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

/** Text as it's shown. Uzbek typed with a plain ' gets its curly ones, which every font has: o‘ g‘ and ’. */
export const shown = (text: string, lang: string) =>
  lang === 'uz'
    ? text.replace(/([oOgG])['‘’`]/g, '$1‘').replace(/(\p{L})['‘’`](?=\p{L})/gu, '$1’')
    : text;
