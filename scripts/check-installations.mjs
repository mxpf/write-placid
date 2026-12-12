import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { version } from "../packages/core/index.mjs";

const root = resolve(import.meta.dirname, "..");
const json = path => JSON.parse(readFileSync(path, "utf8"));
const dirs = process.argv.slice(2).map(path => realpathSync(path));
if (new Set(dirs).size !== 2 || dirs.length !== 2 || dirs.includes(realpathSync(root))) {
  throw new Error("Supply two distinct reviewed checkouts for the downstream site and Studio");
}
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const revision = git("rev-parse", "HEAD");
const key = json(resolve(root, "package.json")).name;
const artifact = "https://codeload.github.com/mxpf/write-placid/tar.gz/" + revision;
if (git("status", "--porcelain", "--", "packages/core", "package.json")) {
  throw new Error("Commit the candidate before checking installations");
}
const pins = dirs.map(dir => {
  const manifest = json(resolve(dir, "package.json"));
  const pin = json(resolve(dir, "package-lock.json")).packages["node_modules/" + key];
  if (manifest.dependencies[key] !== artifact || pin?.resolved !== artifact ||
      pin.version !== version || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(pin.integrity)) {
    throw new Error("Installation must pin the reviewed core " + revision);
  }
  return pin.integrity;
});
if (pins[0] !== pins[1]) throw new Error("Installations disagree on archive integrity");

function npm(cwd, ...args) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: "inherit" });
}

npm(root, "run", "check");
for (const dir of dirs) {
  npm(dir, "ci");
  npm(dir, "run", "check");
}
console.log("Template, site and Studio passed for " + revision);
