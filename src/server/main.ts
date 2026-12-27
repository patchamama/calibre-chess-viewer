import { answer } from './answers'

/**
 * Runs in the page of calibre's viewer before the viewer does. Its requests go to an
 * XMLHttpRequest that reads the answers worked out in the browser instead of the network.
 */
const base = location.pathname.replace(/[^/]*$/, '')
const Real = window.XMLHttpRequest

class LocalRequest extends Real {
  private path: string | null = null
  private query = new URLSearchParams()

  open(method: string, url: string | URL, ...rest: unknown[]): void {
    const to = new URL(url, location.href)
    this.path = to.origin === location.origin && to.pathname.startsWith(base) ? to.pathname.slice(base.length).replace(/^(index\.html)?\/+/, '') : null
    this.query = to.searchParams
    // Opened for now with an address that is always there, so that the type of the answer can be set.
    super.open(this.path === null ? method : 'GET', this.path === null ? to.href : 'data:,', ...(rest as [boolean]))
  }

  setRequestHeader(name: string, value: string): void { if (this.path === null) super.setRequestHeader(name, value) }

  send(body?: Document | XMLHttpRequestBodyInit | null): void {
    if (this.path === null) { super.send(body); return }
    const { responseType, timeout } = this
    const reply = (blob: Blob | null) => {
      const url = blob ? URL.createObjectURL(blob) : 'blob:missing'
      super.open('GET', url)
      this.responseType = responseType
      this.timeout = timeout
      this.addEventListener('loadend', () => URL.revokeObjectURL(url), { once: true })
      super.send()
    }
    answer(this.path, this.query).then((a) => reply(a ? new Blob([a.body as BlobPart], { type: a.type }) : null), (e) => { console.error(e); reply(null) })
  }
}
window.XMLHttpRequest = LocalRequest

// The frame of the text speaks to the board through this page, since it is inside it.
window.addEventListener('message', (event) => {
  if (event.data?.chessViewer && window.parent !== window) {
    // calibre's own listener takes only its encrypted messages.
    event.stopImmediatePropagation()
    if (event.source === window.parent) document.querySelectorAll('iframe').forEach((f) => f.contentWindow?.postMessage(event.data, '*'))
    else window.parent.postMessage(event.data, location.origin)
  }
})

// Leaving the book goes back to the shelf of this page, not to the library of calibre.
const reading = () => /[?&#]mode=read_book/.test(location.hash + location.search)
const check = () => { if (!reading() && window.parent !== window) window.parent.postMessage({ chessViewer: 'closed' }, location.origin) }
for (const name of ['pushState', 'replaceState'] as const) {
  const real = history[name].bind(history)
  history[name] = (...args: Parameters<History['pushState']>) => { real(...args); check() }
}
window.addEventListener('popstate', check)
