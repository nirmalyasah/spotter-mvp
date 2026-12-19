// Splits a document into small passages (about 1,000 characters) for Pinecone to search.
// Splits on headings and paragraphs, so each passage stays about one topic, and starts each passage
// with "Title > Heading" so it still makes sense on its own.

const slug = (s) => s.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "doc";

// A very long paragraph is split at sentence ends.
function splitLong(text, max) {
  if (text.length <= max) return [text];
  const out = []; let cur = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (sentence.length > max) { // a single huge sentence: cut it by words
      if (cur) { out.push(cur); cur = ""; }
      let part = "";
      for (const w of sentence.split(/\s+/)) { if ((part + " " + w).length > max) { out.push(part); part = w; } else part = part ? part + " " + w : w; }
      cur = part; continue;
    }
    if ((cur + " " + sentence).trim().length > max) { out.push(cur); cur = sentence; } else cur = cur ? cur + " " + sentence : sentence;
  }
  if (cur) out.push(cur);
  return out;
}

export function chunkDocument(source, text, maxChars = 1000) {
  let title = source.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  let heading = "", titleSet = false, para = [];
  const blocks = [];
  const flush = () => { if (para.length) { blocks.push({ heading, text: para.join("\n").trim() }); para = []; } };
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      if (h[1].length === 1 && !titleSet) { title = h[2].trim(); titleSet = true; }
      heading = h[2].trim();
      continue;
    }
    if (line.trim() === "") flush(); else para.push(line);
  }
  flush();

  const packed = []; let cur = null;
  const push = () => { if (cur && cur.text.trim()) packed.push(cur); cur = null; };
  for (const b of blocks) {
    for (const piece of splitLong(b.text, maxChars)) {
      if (cur && cur.heading === b.heading && cur.text.length + piece.length + 2 <= maxChars) cur.text += "\n\n" + piece;
      else { push(); cur = { heading: b.heading, text: piece }; }
    }
  }
  push();

  return packed.map((c, i) => ({
    _id: `${slug(source)}#${i + 1}`,
    title, source, heading: c.heading,
    chunk_text: (c.heading && c.heading !== title ? `${title} > ${c.heading}\n` : `${title}\n`) + c.text,
  }));
}
