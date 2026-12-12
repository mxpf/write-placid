import assert from "node:assert/strict";
import test from "node:test";
import { normalizeIncomingDocument } from "../app/content.ts";
import { planSave, withEditBase } from "../app/save-state.ts";

const opening = "Opening.\n\n";
const end = "\n\nClosing.";
const body = opening + "Cut this paragraph." + end;
const first = withEditBase(normalizeIncomingDocument({ title: "Example", body }));
const removed = withEditBase({ ...first, body: "Opening." + end, kdriveEtag: "later" });

test("an old tab appending to an earlier body cannot silently restore a deleted paragraph", () => {
  const local = { ...first, body: body + "\n\nNew ending." };
  const result = planSave(local, removed);
  assert.match(result.error ?? "", /different writing/);
  assert.equal(result.rebased, false);
  assert.equal(local.body, body + "\n\nNew ending.");
  assert.equal(removed.body, "Opening." + end);
});

test("a concurrent title edit preserves the paragraph deletion", () => {
  const result = planSave({ ...first, title: "New title" }, removed);
  assert.equal(result.error, null);
  assert.equal(result.document.body, removed.body);
  assert.equal(result.document.title, "New title");
});

test("a cut still conflicts when another paragraph was revised or the entire body was cleared", () => {
  for (const [remote, local] of [
    ["Revised opening." + end, "Revised opening." + end + "\n\nCut this paragraph."],
    ["", body + "\n\nNew ending."],
    [opening + "Closing.", opening + "Revised middle." + end],
  ]) {
    const canonical = withEditBase({ ...first, body: remote, kdriveEtag: "later" });
    const result = planSave({ ...first, body: local }, canonical);
    assert.match(result.error ?? "", /different writing/);
    assert.equal(result.rebased, false);
  }
});

test("typing after a previously saved insertion still rebases", () => {
  const prior = withEditBase({ ...first, body: body + " First.", kdriveEtag: "later" });
  const result = planSave({ ...first, body: prior.body + " Next." }, prior);
  assert.equal(result.error, null);
  assert.equal(result.document.body, prior.body + " Next.");
});

test("an insertion after a supplementary character keeps its edit baseline", () => {
  const base = withEditBase({ ...first, body: "A 𝄞 symbol." });
  const saved = withEditBase({ ...base, body: base.body + " First.", kdriveEtag: "later" });
  const result = planSave({ ...base, body: saved.body + " Next." }, saved);
  assert.equal(result.error, null);
  assert.equal(result.document.body, saved.body + " Next.");
});
