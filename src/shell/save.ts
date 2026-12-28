/** Gives a file to the reader. */
export function save(name: string, blob: Blob): void {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name.replace(/[\\/:*?"<>|]+/g, ' ').trim()
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
