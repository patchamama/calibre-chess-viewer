import { modernise } from '../chess/shared/notation/modernise'
import { readBoard } from '../content/readPieces'

export type Task = { board: Float32Array } | { text: string; lang: Parameters<typeof modernise>[1]; options: Parameters<typeof modernise>[2] }
self.onmessage = (e: MessageEvent<Task>) => self.postMessage('board' in e.data ? readBoard(e.data.board) : modernise(e.data.text, e.data.lang, e.data.options))
