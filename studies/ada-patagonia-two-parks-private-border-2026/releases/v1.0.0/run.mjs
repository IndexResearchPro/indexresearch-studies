import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculate } from "./CALCULATION.mjs";

const load = name => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const result = calculate(load("./protocol.json"), load("./EVIDENCE_MATRIX.json"));
assert.deepEqual(result, load("./RESULTS.json"));
process.stdout.write(JSON.stringify(result, null, 2) + "\n");
