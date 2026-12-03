const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function splitStory(text, words = []) {
  const known = words.filter(w => w.tu);
  if (!text || !known.length) return [{ text: text || '' }];
  const pattern = new RegExp(`(?<![\\p{L}])(${known.map(w => escape(w.tu)).sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}])`, 'giu');
  const parts = text.split(pattern).filter(Boolean).map(part => {
    const word = known.find(w => w.tu.toLowerCase() === part.toLowerCase());
    return word ? { text: part, word } : { text: part };
  });
  parts.forEach((part, i) => {
    const next = parts[i + 1];
    const tail = part.word && next && !next.word ? next.text.match(/^[.,;:!?"')\]]+/)?.[0] : null;
    if (tail) {
      part.tail = tail;
      next.text = next.text.slice(tail.length);
    }
  });
  return parts.filter(part => part.text);
}
