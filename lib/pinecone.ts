// Looks things up in your own documents, which live in a Pinecone index.
// Pinecone turns text into searchable vectors itself ("integrated embedding"), so we only send and receive text.
// If anything goes wrong, searchKnowledge returns [] and the coach still answers without notes.

import { KB_DATA } from "./kb-data.ts";

const API_VERSION = "2025-10";
export const KB_NAMESPACE = () => process.env.PINECONE_NAMESPACE || "spotter";
const indexName = () => process.env.PINECONE_INDEX || "spotter-kb";
const minScore = () => Number(process.env.KB_MIN_SCORE) || 0.3;

export type Passage = { text: string; title: string; source: string; score: number };

export const knowledgeConfigured = () => {
  const k = process.env.PINECONE_API_KEY;
  return !!k && !k.includes("paste_your");
};

let cachedHost: string | undefined;

async function indexHost(): Promise<string> {
  if (process.env.PINECONE_INDEX_HOST) return process.env.PINECONE_INDEX_HOST;
  if (cachedHost) return cachedHost;
  const res = await fetch(`https://api.pinecone.io/indexes/${indexName()}`, {
    headers: { "Api-Key": process.env.PINECONE_API_KEY!, "X-Pinecone-Api-Version": API_VERSION },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Pinecone describe index failed (${res.status})`);
  cachedHost = (await res.json()).host as string;
  return cachedHost;
}

// Built-in search over the bundled documents (no outside service). Used when Pinecone is not set up or fails.
const STOP = new Set("a an the and or of to in on is it i my me do does did can how what when why should would could about for with at be are am if so that this there then you your we our".split(" "));
const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => (w.length > 3 ? w.replace(/(ing|ed|es|s)$/, "") : w));
const DOCS = KB_DATA.map((d) => ({ ...d, set: new Set(words(d.text)) }));
const IDF = (w: string) => Math.log(1 + DOCS.length / (1 + DOCS.filter((d) => d.set.has(w)).length));

export function localSearch(query: string, topK = 4): Passage[] {
  const q = [...new Set(words(query))];
  const total = q.reduce((a, w) => a + IDF(w), 0);
  if (!total) return [];
  return DOCS.map((d) => ({ text: d.text, title: d.title, source: d.source, score: q.reduce((a, w) => a + (d.set.has(w) ? IDF(w) : 0), 0) / total }))
    .filter((p) => p.score >= 0.34).sort((a, b) => b.score - a.score).slice(0, topK);
}

// Finds the passages in your documents that best match a question.
export async function searchKnowledge(query: string, topK = 4): Promise<Passage[]> {
  if (!query.trim()) return [];
  if (!knowledgeConfigured()) return localSearch(query, topK);
  try {
    const host = await indexHost();
    const base = host.startsWith("http") ? host : `https://${host}`;
    const res = await fetch(`${base}/records/namespaces/${KB_NAMESPACE()}/search`, {
      method: "POST",
      headers: {
        "Api-Key": process.env.PINECONE_API_KEY!, "Content-Type": "application/json", Accept: "application/json",
        "X-Pinecone-Api-Version": API_VERSION,
      },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ query: { inputs: { text: query.slice(0, 1000) }, top_k: topK }, fields: ["chunk_text", "title", "source"] }),
    });
    if (!res.ok) throw new Error(`Pinecone search failed (${res.status})`);
    const hits: any[] = (await res.json()).result?.hits ?? [];
    return hits
      .map((h) => ({ text: String(h.fields?.chunk_text ?? ""), title: String(h.fields?.title ?? ""), source: String(h.fields?.source ?? ""), score: Number(h._score ?? 0) }))
      .filter((p) => p.text && p.score >= minScore());
  } catch (e) {
    console.error("knowledge search failed, using built-in search:", (e as Error).message);
    return localSearch(query, topK);
  }
}
