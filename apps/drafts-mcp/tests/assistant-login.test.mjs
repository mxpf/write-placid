import assert from "node:assert/strict";
import test from "node:test";
import { handleAccessRequest } from "../src/access-handler.ts";

const origin = "https://drafts.example.invalid";
const info = { clientId: "sample", redirectUri: "https://client.example.invalid/return",
  scope: ["drafts"], state: "Édition", codeChallenge: "test-challenge" };

function fixture() {
  const stored = new Map();
  const env = {
    COOKIE_ENCRYPTION_KEY: crypto.randomUUID(),
    ACCESS_AUTHORIZATION_URL: "https://identity.example.invalid/authorize",
    ACCESS_TOKEN_URL: "https://identity.example.invalid/token",
    ACCESS_JWKS_URL: "https://identity.example.invalid/keys",
    ACCESS_CLIENT_ID: "studio",
    OAUTH_PROVIDER: {
      parseAuthRequest: async () => info,
      lookupClient: async () => ({ clientName: "Sample" }),
      completeAuthorization: async ({ request }) => {
        assert.deepEqual(request, info);
        return { redirectTo: info.redirectUri };
      },
    },
    OAUTH_KV: {
      put: async (key, value, opts) => { assert.equal(opts.expirationTtl, 600); stored.set(key, value); },
      get: async key => stored.get(key),
      delete: async key => stored.delete(key),
    },
  };
  const run = (path, cookie = "", body) => handleAccessRequest(new Request(origin + path, {
    headers: { cookie, origin }, method: body ? "POST" : "GET", body,
  }), env, {});
  return { run, stored, env };
}

function cookie(response, name) {
  const header = response.headers.getSetCookie().find(value => value.startsWith("__Host-" + name + "="));
  assert.ok(header);
  for (const flag of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) assert.ok(header.includes(flag));
  return header.split(";")[0];
}

async function consent(run) {
  const page = await run("/authorize");
  const html = await page.text();
  const form = new URLSearchParams();
  for (const name of ["csrf_token", "state"]) {
    const value = html.match(new RegExp('name="' + name + '" value="([^"]+)"'))?.[1];
    assert.ok(value);
    form.set(name, value);
  }
  return { csrf: cookie(page, "CSRF_TOKEN"), form };
}

test("consent covers the original request, one browser and one unambiguous form", async () => {
  const { run, stored } = fixture();
  const { csrf, form } = await consent(run);
  const changed = new URLSearchParams(form);
  changed.set("state", "changed");
  const duplicate = new URLSearchParams(form);
  duplicate.append("state", "other");
  for (const [value, data] of [[csrf, changed], [csrf, duplicate], ["", form], [(await consent(run)).csrf, form]]) {
    assert.equal((await run("/authorize", value, data)).status, 400);
  }
  assert.equal(stored.size, 0);
});

test("both first and remembered sign-ins require the initiating browser before exchange", async t => {
  const { run, stored, env } = fixture();
  const { csrf, form } = await consent(run);
  const first = await run("/authorize", csrf, form);
  assert.equal(first.status, 302);
  const approved = cookie(first, "APPROVED_CLIENTS");
  const again = await run("/authorize", approved);
  assert.equal(again.status, 302);
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, false, ["sign", "verify"]);
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const data = encode({ kid: "fixture", alg: "RS256" }) + "." + encode({
    sub: "writer", email: "test@example.invalid", name: "Writer", aud: "studio", exp: Date.now() / 1000 + 90,
  });
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, Buffer.from(data));
  let exchanges = 0;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url).endsWith("/keys")) {
      const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
      return Response.json({ keys: [{ ...jwk, kid: "fixture" }] });
    }
    assert.equal(String(url), "https://identity.example.invalid/token");
    assert.ok(new URLSearchParams(init.body).get("code_verifier"));
    exchanges++;
    return Response.json({ access_token: "fixture", id_token: data + "." + Buffer.from(signature).toString("base64url") });
  });
  for (const [current, other] of [[first, again], [again, first]]) {
    const state = new URL(current.headers.get("location")).searchParams.get("state");
    const bound = cookie(current, "OAUTH_BINDING");
    const callback = "/callback?code=fixture&state=" + encodeURIComponent(state);
    const before = exchanges;
    for (const wrong of ["", cookie(other, "OAUTH_BINDING"), bound + "; " + bound]) {
      assert.equal((await run(callback, wrong)).status, 400);
    }
    assert.equal(exchanges, before);
    const completed = await run(callback, bound);
    assert.equal(completed.status, 302);
    assert.equal(completed.headers.get("location"), info.redirectUri);
    assert.match(completed.headers.get("set-cookie"), /Max-Age=0/);
    assert.equal((await run(callback, bound)).status, 400);
    assert.equal(exchanges, before + 1);
  }
  const otherApp = await run("/authorize", approved);
  const state = new URL(otherApp.headers.get("location")).searchParams.get("state");
  env.ACCESS_CLIENT_ID = "different-client";
  const denied = await run("/callback?code=fixture&state=" + encodeURIComponent(state), cookie(otherApp, "OAUTH_BINDING"));
  assert.equal(denied.status, 401);
  assert.equal(denied.headers.get("location"), null);
  assert.equal(stored.size, 0);
});
