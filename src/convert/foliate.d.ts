declare module 'foliate-js/mobi.js' {
  export class MOBI { constructor(tools: { unzlib: (bytes: Uint8Array) => Uint8Array }); open(file: Blob): Promise<import('./toEpub').Said> }
}
declare module 'foliate-js/fb2.js' { export function makeFB2(file: Blob): Promise<import('./toEpub').Said> }
