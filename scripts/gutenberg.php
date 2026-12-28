<?php
// Brings one book of Project Gutenberg to the viewer: its site lets no other page take its files. Only an EPUB by its number, and nothing else.
declare(strict_types=1);
$refuse = static function (int $code, string $why): never { http_response_code($code); header('Content-Type: text/plain; charset=utf-8'); echo $why; exit; };
$id = $_GET['id'] ?? '';
if (!is_string($id) || !preg_match('/^[1-9]\d{0,6}$/', $id)) $refuse(400, 'Which book?');
set_time_limit(600);
$file = tmpfile();
$c = curl_init("https://www.gutenberg.org/ebooks/$id.epub3.images");
curl_setopt_array($c, [CURLOPT_FILE => $file, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_FAILONERROR => true, CURLOPT_CONNECTTIMEOUT => 15, CURLOPT_TIMEOUT => 500, CURLOPT_USERAGENT => 'CalibreChessViewer/1.0']);
// Some installations name a file of certificates that is not there.
if (!is_file((string) ini_get('curl.cainfo'))) foreach (['/etc/ssl/certs/ca-certificates.crt', '/etc/ssl/cert.pem', '/etc/pki/tls/certs/ca-bundle.crt'] as $ca) if (is_file($ca)) { curl_setopt($c, CURLOPT_CAINFO, $ca); break; }
if (!curl_exec($c)) $refuse(502, 'Project Gutenberg: ' . (curl_getinfo($c, CURLINFO_RESPONSE_CODE) ?: curl_error($c)));
fflush($file);
$size = fstat($file)['size'];
rewind($file);
if (fread($file, 2) !== 'PK') $refuse(502, 'Project Gutenberg sent no EPUB');
rewind($file);
header('Content-Type: application/epub+zip');
header("Content-Length: $size");
fpassthru($file);
