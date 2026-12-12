import assert from "node:assert/strict";
import test from "node:test";
import { pagesEnvironment } from "../scripts/pages-environment.mjs";

test("a copy publishes to its own Pages address, including user sites and custom domains", () => {
  for (const [repo, setting, url, base, demo] of [
    ["author/starter", "https://example.com", "https://demo.test/starter", "/starter", "https://demo.test/starter"],
    ["reader/notes", "https://example.com", "https://reader.github.io/notes", "/notes"],
    ["reader/reader.github.io", "https://example.com", "https://reader.github.io", ""],
    ["reader/notes", "https://notes.test/", "https://notes.test", ""],
    ["reader/notes", "https://notes.test/essays/", "https://notes.test/essays", "/essays"],
  ]) {
    assert.deepEqual(pagesEnvironment(repo, setting, demo), {
      WRITE_PLACID_SITE_URL: url,
      PAGES_BASE_PATH: base,
      NEXT_PUBLIC_PAGES_BASE_PATH: base,
    });
  }
  assert.throws(() => pagesEnvironment("", "https://example.com"), /repository/);
  assert.throws(() => pagesEnvironment("reader/notes", "https://notes.test/?draft"), /HTTPS/);
});
