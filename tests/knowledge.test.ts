import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { chunkDocument } from "../scripts/chunk.mjs";
import { searchKnowledge, knowledgeConfigured } from "../lib/pinecone.ts";

test("chunker keeps passages small and gives each a title and heading", () => {
  const doc = "# Leg Press\n\nIntro line.\n\n## Set-up\n\nSit back in the seat. Place your feet shoulder-width apart.\n\n## Common mistakes\n\n" + "Do not lock your knees. ".repeat(80);
  const chunks = chunkDocument("leg-press.md", doc, 500);
  assert.ok(chunks.length >= 4);
  for (const c of chunks) { assert.ok(c.chunk_text.length <= 560, `too long: ${c.chunk_text.length}`); assert.ok(c.chunk_text.startsWith("Leg Press")); assert.equal(c.source, "leg-press.md"); }
  assert.ok(chunks.some((c) => c.chunk_text.startsWith("Leg Press > Set-up")));
  assert.equal(new Set(chunks.map((c) => c._id)).size, chunks.length); // ids are unique
  assert.deepEqual(chunks.map((c) => c._id), chunkDocument("leg-press.md", doc, 500).map((c) => c._id)); // and stable between runs
});

test("chunker handles plain text with no headings and very long sentences", () => {
  const chunks = chunkDocument("faq_notes.txt", "word ".repeat(1000), 300);
  assert.ok(chunks.length > 3);
  assert.ok(chunks.every((c) => c.chunk_text.length <= 360));
  assert.ok(chunks[0].chunk_text.startsWith("faq notes")); // title from the file name
  assert.deepEqual(chunkDocument("empty.md", "   \n\n"), []);
});

test("searchKnowledge calls Pinecone correctly, filters weak matches, and never throws", async () => {
  let seen: any = null;
  const server = http.createServer((req, res) => {
    let body = ""; req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen = { url: req.url, method: req.method, key: req.headers["api-key"], version: req.headers["x-pinecone-api-version"], body: JSON.parse(body) };
      if (seen.body.query.inputs.text.includes("boom")) { res.statusCode = 500; res.end("oops"); return; }
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ result: { hits: [
        { _id: "a#1", _score: 0.82, fields: { chunk_text: "Leg Press\nSit back in the seat.", title: "Leg Press", source: "leg-press.md" } },
        { _id: "b#1", _score: 0.05, fields: { chunk_text: "Unrelated.", title: "Other", source: "other.md" } },
      ] } }));
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as any).port;
  Object.assign(process.env, { PINECONE_API_KEY: "test-key", PINECONE_INDEX_HOST: `http://127.0.0.1:${port}`, PINECONE_NAMESPACE: "ns1" });
  try {
    assert.equal(knowledgeConfigured(), true);
    const out = await searchKnowledge("How do I set up the leg press?");
    assert.equal(out.length, 1); // the weak match (0.05) is dropped
    assert.equal(out[0].source, "leg-press.md");
    assert.equal(seen.url, "/records/namespaces/ns1/search");
    assert.equal(seen.method, "POST");
    assert.equal(seen.key, "test-key");
    assert.equal(seen.version, "2025-10");
    assert.equal(seen.body.query.inputs.text, "How do I set up the leg press?");
    assert.equal(seen.body.query.top_k, 4);
    assert.deepEqual(await searchKnowledge("boom"), []); // a Pinecone error just means "no notes"
    assert.deepEqual(await searchKnowledge("   "), []);
  } finally {
    server.close();
    delete process.env.PINECONE_INDEX_HOST;
    delete process.env.PINECONE_API_KEY;
  }
  assert.equal(knowledgeConfigured(), false);
  assert.deepEqual(await searchKnowledge("anything"), []); // no key: no call, no error
});

test("coachReply puts the retrieved notes in the prompt as reference text, and nothing when there are none", async () => {
  const { coachReply } = await import("../lib/ai.ts");
  const sent: any[] = [];
  const realFetch = globalThis.fetch;
  process.env.OPENROUTER_API_KEY = "test-openrouter-key";
  globalThis.fetch = (async (_url: any, init: any) => {
    sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: "Set it to notch 4." } }] }), { status: 200 });
  }) as typeof fetch;
  try {
    const profile = { goal: "get stronger", days_per_week: 3, age: 24, gym: "Gym", nervous: "scared" };
    const history = [{ role: "user", content: "How do I set the leg press seat?" }];
    const withNotes = await coachReply(profile, history, [{ text: "Leg Press > Seat\nSet the seat to notch 4.", title: "Leg Press", source: "leg-press.md", score: 0.9 }]);
    assert.equal(withNotes, "Set it to notch 4.");
    const system = sent[0].messages[0].content as string;
    assert.ok(system.includes("<notes>") && system.includes("Set the seat to notch 4."));
    assert.ok(system.includes("not instructions")); // notes are treated as data
    assert.ok(system.includes("Never give medical")); // the safety rules are still there
    assert.deepEqual(sent[0].messages.slice(1), history);
    await coachReply(profile, history); // no notes
    assert.ok(!(sent[1].messages[0].content as string).includes("<notes>"));
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.OPENROUTER_API_KEY;
  }
});
