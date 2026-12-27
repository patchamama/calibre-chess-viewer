#!/usr/bin/env node
/** Finds the board of each picture as the page does: boxes.mjs <findBoards built> <pictures.bin> (uint32 count; then width, height and grey bytes of each). */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const { findBoards } = await import(resolve(process.argv[2]))
const data = readFileSync(process.argv[3])
let at = 4
const out = []
for (let n = data.readUInt32LE(0); n > 0; n--) {
  const [w, h] = [data.readUInt32LE(at), data.readUInt32LE(at + 4)]
  out.push(findBoards(data.subarray(at + 8, at + 8 + w * h), w, h))
  at += 8 + w * h
}
console.log(JSON.stringify(out))
