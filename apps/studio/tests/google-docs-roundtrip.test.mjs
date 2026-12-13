import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const script = readFileSync(new URL("../google-apps-script/Code.gs", import.meta.url), "utf8");
const types = { PARAGRAPH: "paragraph", TEXT: "text", LIST_ITEM: "list" };

function fixture(kind = types.PARAGRAPH, inline = types.TEXT) {
  const state = { cleared: 0, writes: 0 };
  const text = {
    getText: () => "Café",
    isItalic: () => true,
    getLinkUrl: () => "https://example.org/",
  };
  const child = {
    getType: () => kind, getNumChildren: () => 1,
    getChild: () => ({ getType: () => inline }),
    getHeading: () => "normal", editAsText: () => text,
  };
  const body = {
    getChild: () => child, getNumChildren: () => 1,
    clear() { state.cleared++; },
  };
  const document = { getBody: () => body, saveAndClose() { state.writes++; } };
  const file = { getName: () => "Test", getLastUpdated: () => new Date(1234) };
  const bridge = vm.createContext({
    DriveApp: { getFileById: () => file },
    DocumentApp: { openById: () => document, ElementType: types, ParagraphHeading: {NORMAL: "normal"} },
  });
  vm.runInContext(script, bridge);
  return { bridge, state };
}

test("Google Docs keeps accents, italics and the link on the same words", () => {
  const {bridge} = fixture();
  const markdown = bridge.readDocument_("fixture").body;
  assert.equal(markdown, "[*Café*](https://example.org/)");
  const parsed = bridge.parseInlineMarkdown_(markdown);
  assert.equal(parsed.text, "Café");
  assert.deepEqual({...parsed.styles[0]}, {start: 0, end: 3, italic: true, link: "https://example.org/"});
  assert.equal(bridge.parseInlineMarkdown_("keep_this_name").text, "keep_this_name");
});

test("unsupported Google Docs content stops a save before clearing anything", () => {
  for (const args of [["list"], ["table"], ["paragraph", "image"]]) {
    const {bridge, state} = fixture(...args);
    assert.throws(() => bridge.writeDocument_({documentId:"fixture", expectedRevision:"1234", body:"draft"}), /unsupported/i);
    assert.deepEqual(state, {cleared:0, writes:0});
  }
});

test("stale Google Docs edits leave the original intact", () => {
  const {bridge, state} = fixture();
  assert.throws(() => bridge.writeDocument_({documentId:"fixture", expectedRevision:"1233", body:"draft"}), /changed/);
  assert.deepEqual(state, {cleared:0, writes:0});
});
