#!/usr/bin/env node
/**
 * MG-02 · 压力测试脚本
 * 用合成数据把样例库/条款库放大，压 run()（召回+排序主路径）与 draft()（拼装路径），
 * 度量：单次延迟、批量吞吐、内存增量、极端输入（超大文本/超多标签维度）。
 * 阈值（教学基准【待核】）：run 单次 P95 < 5ms @1k 样例；draft < 2ms；无内存泄漏迹象。
 * 用法：node test-stress.js
 */
"use strict";
const path = require("path");
const E = require(path.resolve(__dirname, "../engine.js"));
const D0 = require(path.resolve(__dirname, "../data.js"));

let pass = 0, fail = 0; const fails = [];
function T(name, cond, detail) {
  if (cond) { pass++; console.log("  ✔ " + name + (detail ? "（" + detail + "）" : "")); }
  else { fail++; fails.push(name + (detail ? "｜" + detail : "")); console.log("  ✘ " + name + (detail ? "｜" + detail : "")); }
}
function ms(fn, n) {
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < n; i++) fn(i);
  return Number(process.hrtime.bigint() - t0) / 1e6 / n;
}
function msP95(fn, n) {
  const arr = [];
  for (let i = 0; i < n; i++) { const t = process.hrtime.bigint(); fn(i); arr.push(Number(process.hrtime.bigint() - t) / 1e6); }
  arr.sort((a, b) => a - b);
  return { avg: arr.reduce((a, b) => a + b, 0) / n, p95: arr[Math.floor(n * 0.95)], max: arr[n - 1] };
}

/* ── 合成数据生成 ── */
const TOPICS = D0.tagDict.topic, SECTORS = D0.tagDict.sector, RISKS = D0.tagDict.riskType;
function synthSamples(n) {
  const arr = [];
  for (let i = 0; i < n; i++) {
    arr.push({
      id: "S-" + i, name: "合成·合同" + i + "（脱敏）",
      tags: { topic: TOPICS[i % TOPICS.length], sector: SECTORS[i % SECTORS.length], riskType: RISKS[i % RISKS.length] },
      stdCandidates: [], amount: "x", parties: "x",
      clauses: [{ seq: 1, title: "条款", text: "合成文本 " + (i % 7) }],
      rounds: Array.from({ length: i % 5 }, (_, r) => ({ round: r + 1, by: "法务", result: "退回", note: "n" })),
      status: ["待检索","待标红","已标红","已出清单","已闭环"][i % 5],
      knownIssues: []
    });
  }
  return arr;
}
function swapSamples(next) { const old = D0.samples; D0.samples = next; return old; }

console.log("══════ S1 · run() 数据规模梯度 ══════");
const TOPIC = "付款与结算 违约 知识产权 保密";
const tiers = [100, 1000, 10000];
const stats = {};
tiers.forEach(n => {
  const old = swapSamples(synthSamples(n));
  const s = msP95(() => E.run(TOPIC, 20), 200);
  stats[n] = s;
  console.log("   n=" + n + " 样例：avg " + s.avg.toFixed(3) + "ms ｜ P95 " + s.p95.toFixed(3) + "ms ｜ max " + s.max.toFixed(2) + "ms");
  swapSamples(old);
});
T("S1.1 1k 样例 run P95 < 5ms【待核阈值】", stats[1000].p95 < 5, stats[1000].p95.toFixed(2) + "ms");
T("S1.2 10k 样例 run P95 < 50ms（浏览器单帧 16ms×3，教学可接受线【待核】）", stats[10000].p95 < 50, stats[10000].p95.toFixed(2) + "ms");
T("S1.3 规模线性：10k 延迟 < 100× 1k 延迟（无指数劣化）", stats[10000].p95 < stats[1000].p95 * 100);

console.log("══════ S2 · draft() 拼装路径 ══════");
{
  const s = msP95(i => E.draft("C-" + (i % 9 + 1), TOPIC), 500);
  console.log("   draft：avg " + s.avg.toFixed(3) + "ms ｜ P95 " + s.p95.toFixed(3) + "ms");
  T("S2.1 draft P95 < 2ms【待核阈值】", s.p95 < 2, s.p95.toFixed(3) + "ms");
}
{ // 超长条款文本（1MB 级 clauses.text 输入）
  const big = JSON.parse(JSON.stringify(D0.samples[0]));
  big.id = "C-BIG"; big.clauses = [{ seq: 1, title: "巨段", text: "甲".repeat(500000) }];
  D0.samples.push(big);
  const t = msP95(() => E.draft("C-BIG", TOPIC), 50);
  T("S2.2 50 万字条款 draft 仍 < 5ms【待核】", t.p95 < 5, t.p95.toFixed(3) + "ms");
  D0.samples = D0.samples.filter(x => x.id !== "C-BIG");
}

console.log("══════ S3 · 极端输入 ══════");
{
  const hugeTopic = TOPIC + " 会展 物流 数智 广告 " + "冗余".repeat(500); // 超长主题串
  const t = msP95(() => E.run(hugeTopic, 50), 100);
  T("S3.1 超长主题串不劣化（avg < 10ms）", t.avg < 10, t.avg.toFixed(2) + "ms");
  T("S3.2 topN 大于总数不越界", E.run(TOPIC, 999).results.length <= 9);
  T("S3.3 topN=0 / 负数 / NaN 不崩溃", (() => { try { E.run(TOPIC, 0); E.run(TOPIC, -5); E.run(TOPIC, NaN); return true; } catch (e) { return false; } })());
  T("S3.4 全 special-char 主题不崩溃", (() => { try { E.run("<script>&\"' 　✨", 5); return true; } catch (e) { return false; } })());
}
{ // 1k 合成样例 + 全库检索后连续压 run，观察 heap 是否只增不减（泄漏迹象）
  const old = swapSamples(synthSamples(2000));
  global.gc && global.gc();
  const h0 = process.memoryUsage().heapUsed;
  for (let i = 0; i < 3000; i++) E.run(TOPIC, 10);
  global.gc && global.gc();
  const h1 = process.memoryUsage().heapUsed;
  const incMB = (h1 - h0) / 1048576;
  T("S3.5 3000 次连跑后堆增量 < 30MB（无失控泄漏迹象【待核】）", incMB < 30, incMB.toFixed(1) + "MB");
  swapSamples(old);
}

console.log("══════ S4 · 并发/连击模拟（单线程事件循环下的连续点击） ══════");
{
  const old = swapSamples(synthSamples(500));
  const t = msP95(() => { const r = E.run(TOPIC, 10); r.results.forEach(x => E.draft(x.id, TOPIC)); }, 300);
  console.log("   run+10×draft 连击：avg " + t.avg.toFixed(3) + "ms ｜ P95 " + t.p95.toFixed(3) + "ms");
  T("S4.1 一次完整「跑分+逐行出草稿」链路 P95 < 30ms（用户无感知线【待核】）", t.p95 < 30, t.p95.toFixed(2) + "ms");
  swapSamples(old);
}

console.log("\n══════ 汇总 ══════");
console.log("通过 " + pass + " / 失败 " + fail);
if (fails.length) { console.log("失败明细："); fails.forEach(f => console.log("  - " + f)); }
process.exitCode = fail ? 1 : 0;
