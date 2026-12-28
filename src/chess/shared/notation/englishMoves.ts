import { figurineToAscii } from './figurineToAscii.js';
import { spanishToEnglish } from './spanishToEnglish.js';

/** The text with English piece letters. With figurines the letters are already sure: "R" is never the Spanish king. */
export const englishMoves = (text: string) => (/[♔-♟]/.test(text) ? figurineToAscii(text).replace(/(?<![\w-])0-0(-0)?(?![\w-])/g, (c) => c.replace(/0/g, 'O')) : spanishToEnglish(figurineToAscii(text)));
