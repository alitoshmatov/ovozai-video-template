/** A word without its punctuation and case, for finding it in the voice's recording. */
export const wordKey = (word: string) =>
  word
    .toLocaleLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]+/gu, '');

/** A line's words as they are said: without <sigh> and other sounds, and without lone dashes. */
export const spokenWords = (line: string) =>
  line
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter((word) => wordKey(word));

/** Text as it's shown. Uzbek typed with a plain ' gets its real letters: oʻ gʻ and ʼ. */
export const shown = (text: string, lang: string) =>
  lang === 'uz'
    ? text.replace(/([oOgG])['‘’`]/g, '$1ʻ').replace(/(\p{L})['‘’`](?=\p{L})/gu, '$1ʼ')
    : text;
