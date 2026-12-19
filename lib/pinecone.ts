// Looks things up in your own documents, which live in a Pinecone index.
// Pinecone turns text into searchable vectors itself ("integrated embedding"), so we only send and receive text.
// If anything goes wrong, searchKnowledge returns [] and the coach still answers without notes.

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

// Finds the passages in your documents that best match a question.
export async function searchKnowledge(query: string, topK = 4): Promise<Passage[]> {
  if (!knowledgeConfigured() || !query.trim()) return [];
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
    console.error("knowledge search failed:", (e as Error).message);
    return [];
  }
}
