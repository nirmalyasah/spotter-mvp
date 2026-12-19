// Loads the documents in ./knowledge into Pinecone so the Ask Spotter chatbot can search them.
//   npm run kb:ingest                  upload everything (creates the index the first time)
//   npm run kb:ingest -- --search "how do I set up the leg press?"     try a search
// Needs PINECONE_API_KEY in .env.local. Safe to run again: the same passages are simply overwritten.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { chunkDocument } from "./chunk.mjs";

const VERSION = "2025-10";
const KEY = process.env.PINECONE_API_KEY;
const NAME = process.env.PINECONE_INDEX || "spotter-kb";
const NS = process.env.PINECONE_NAMESPACE || "spotter";
const DIR = "knowledge";
const API = process.env.PINECONE_API_URL || "https://api.pinecone.io"; // only changed in tests
const base = (host) => (host.startsWith("http") ? host : `https://${host}`);
const die = (m) => { console.error("\n✗ " + m + "\n"); process.exit(1); };
if (!KEY || KEY.includes("paste_your")) die("PINECONE_API_KEY is missing. Add it to .env.local (see .env.example), then run this again.");

const headers = { "Api-Key": KEY, "X-Pinecone-Api-Version": VERSION };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fetch with a few retries for rate limits and hiccups
async function pc(url, init = {}, tries = 4) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { ...init, headers: { ...headers, ...(init.headers || {}) } }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.ok || (res.status !== 429 && res.status < 500 && res.status !== 0) || i >= tries) return res;
    await sleep(1500 * i);
  }
}

async function getIndex() {
  const res = await pc(`${API}/indexes/${NAME}`);
  if (res.status === 404) return null;
  if (!res.ok) die(`Couldn't look up the index (${res.status}): ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

async function ensureIndex() {
  let idx = await getIndex();
  if (!idx) {
    console.log(`Creating Pinecone index "${NAME}" (free Starter plan: AWS us-east-1)…`);
    const res = await pc(`${API}/indexes/create-for-model`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: NAME, cloud: "aws", region: "us-east-1",
        embed: { model: "llama-text-embed-v2", metric: "cosine", field_map: { text: "chunk_text" },
          write_parameters: { input_type: "passage", truncate: "END" }, read_parameters: { input_type: "query", truncate: "END" } },
      }),
    });
    if (!res.ok) die(`Couldn't create the index (${res.status}): ${(await res.text()).slice(0, 400)}`);
    idx = await res.json();
  }
  for (let i = 0; !idx.status?.ready; i++) { // wait until it's ready
    if (i > 40) die("The index is taking too long to start. Wait a minute and run this again.");
    process.stdout.write(i ? "." : "Waiting for the index to start");
    await sleep(3000); idx = await getIndex();
  }
  return idx.host;
}

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    if (/^readme\.md$/i.test(f) || f.startsWith("_") || f.startsWith(".")) return [];
    return /\.(md|markdown|txt)$/i.test(f) ? [p] : [];
  });
}

async function search(host, text) {
  const res = await pc(`${base(host)}/records/namespaces/${NS}/search`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: { inputs: { text }, top_k: 4 }, fields: ["chunk_text", "title", "source"] }),
  });
  if (!res.ok) die(`Search failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const hits = (await res.json()).result?.hits ?? [];
  console.log(`\nTop matches for: "${text}"`);
  if (!hits.length) console.log("  (nothing yet. New uploads can take a few seconds to appear, try again.)");
  for (const h of hits) console.log(`  score ${Number(h._score).toFixed(3)}  [${h.fields?.source}]  ${String(h.fields?.chunk_text).replace(/\s+/g, " ").slice(0, 110)}…`);
}

const argv = process.argv.slice(2);
const host = await ensureIndex();
if (argv[0] === "--search") { await search(host, argv.slice(1).join(" ")); process.exit(0); }

let list;
try { list = files(DIR); } catch { die(`There's no "${DIR}" folder. Create it and put your .md or .txt documents inside.`); }
if (!list.length) die(`No documents found in "${DIR}/". Add .md or .txt files (README.md is ignored), then run this again.`);

const records = list.flatMap((p) => chunkDocument(relative(DIR, p), readFileSync(p, "utf8")));
console.log(`\nFound ${list.length} document(s) → ${records.length} passages.`);
for (const p of list) console.log("  •", relative(DIR, p));

for (let i = 0; i < records.length; i += 50) {
  const batch = records.slice(i, i + 50);
  const res = await pc(`${base(host)}/records/namespaces/${NS}/upsert`, {
    method: "POST", headers: { "Content-Type": "application/x-ndjson" },
    body: batch.map((r) => JSON.stringify(r)).join("\n") + "\n",
  });
  if (!res.ok) die(`Upload failed at passage ${i + 1} (${res.status}): ${(await res.text()).slice(0, 400)}`);
  console.log(`Uploaded ${Math.min(i + 50, records.length)} / ${records.length}`);
}

console.log(`\n✓ Done. Your documents are in Pinecone (index "${NAME}", namespace "${NS}").`);
console.log(`\nOptional: add this to .env.local (and Vercel) to save one lookup per question:\n  PINECONE_INDEX_HOST=${host}`);
console.log(`\nTry it:  npm run kb:ingest -- --search "your question here"   (new uploads can take a few seconds to appear)`);
