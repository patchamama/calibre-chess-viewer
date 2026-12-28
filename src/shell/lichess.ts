/** The studies of Lichess (https://lichess.org/api#tag/Studies): the only place there that keeps the comments and variations of a PGN. */
const HOME = 'https://lichess.org'
export const TOKEN_PAGE = `${HOME}/account/oauth/token/create?scopes[]=study:write&description=ChessReader`
/** A study has at most 64 chapters. */
const MOST = 64

async function post<T>(token: string, path: string, body: Record<string, string>): Promise<T> {
  const answer = await fetch(`${HOME}/api/${path}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: new URLSearchParams(body) })
  const said = await answer.text()
  if (!answer.ok) {
    let why = said
    try { why = JSON.parse(said).error ?? said } catch { /* it is text */ }
    throw new Error(`Lichess: ${answer.status} ${typeof why === 'string' ? why.slice(0, 200) : JSON.stringify(why).slice(0, 200)}`)
  }
  return JSON.parse(said) as T
}

/** Puts the games in new private studies of the reader's account, a chapter for each, and gives their addresses. */
export async function toStudies(token: string, name: string, pgns: string[], done: (n: number) => void): Promise<string[]> {
  const urls: string[] = []
  const parts = Math.ceil(pgns.length / MOST)
  for (let i = 0; i < parts; i++) {
    const title = `${name.slice(0, 88)}${name.length < 2 ? ' ChessReader' : ''}${parts > 1 ? ` (${i + 1}/${parts})` : ''}`
    const { id } = await post<{ id: string }>(token, 'study', { name: title, visibility: 'private', computer: 'everyone', explorer: 'everyone', cloneable: 'owner', shareable: 'owner', chat: 'member' })
    await post(token, `study/${id}/import-pgn`, { pgn: pgns.slice(i * MOST, (i + 1) * MOST).join('\n\n\n') })
    urls.push(`${HOME}/study/${id}`)
    done(Math.min(pgns.length, (i + 1) * MOST))
  }
  return urls
}
