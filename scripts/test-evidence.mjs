import assert from "node:assert/strict";
import { fuseRiskScores } from "../lib/analysis/fusion.ts";

const signal = (stream, score, unavailable) => ({ stream, score, unavailable });
for (const rows of [[], [signal("qr", 100)], [signal("visual", null)], [signal("visual", 35, "timeout")]]) {
  const result = fuseRiskScores(rows);
  assert.equal(result.score, null);
  assert.equal(result.label, "insufficient_evidence");
}
for (const [score, label] of [[0,"safe"], [24,"safe"], [25,"suspicious"], [54,"suspicious"], [55,"likely_phishing"], [79,"likely_phishing"], [80,"confirmed_phishing"]]) {
  const result = fuseRiskScores([signal("infrastructure", null), signal("linguistic", score)]);
  assert.equal(result.score, score);
  assert.equal(result.label, label);
}
const all = fuseRiskScores([signal("linguistic", 60), signal("infrastructure", 90), signal("visual", 36), signal("qr", 80)]);
assert.deepEqual(all.breakdown, { linguisticContribution: 20, infrastructureContribution: 35, visualContribution: 10, qrBonus: 8 });
assert.equal(all.score, 73);
assert.equal(fuseRiskScores([signal("visual",100), signal("qr",100)]).score,100);
console.log("Evidence policy checks passed");
