import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

async function observe() {
  const { patterns } = await import("../../assets/patterns.mjs");
  return [patterns.length > 0, new Set(patterns.map(p => p.id)).size === patterns.length,
    patterns.every(p => Boolean(p.ja?.request && p.en?.request))];
}

const rule = "catalog.unique-localized-patterns";
const expected = [true, true, true];
const run = [process.env.GITHUB_SHA, process.env.GITHUB_RUN_ID, process.env.GITHUB_RUN_ATTEMPT].filter(Boolean).join("/") || "local";
const record = { rule, run, expected, replay: "node .github/audit/catalog-unique-localized-patterns.mjs" };
try {
  const actual = await observe();
  const evidence = JSON.stringify(actual);
  const status = isDeepStrictEqual(actual, expected) ? "met" : "finding";
  const sha256 = createHash("sha256").update(evidence).digest("hex");
  console.log(JSON.stringify({ ...record, actual, status, sha256 }));
  process.exitCode = status === "met" ? 0 : 1;
} catch (error) {
  console.log(JSON.stringify({ ...record, status: "unverified", reason: error.name }));
  process.exitCode = 2;
}
