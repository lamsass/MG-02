#!/usr/bin/env node
/**
 * MG-02 · 功能测试脚本（阶段一交付物回归）
 * 覆盖：数据完整性 / run 五判据 / draft 双提示 / 边界 / index.html 内嵌逻辑一致性
 * 用法：node test-functional.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

let pass = 0, fail = 0;
const fails = [];
function T(name, cond, detail) {
  if (cond) { pass++; console.log("  ✔ " + name); }
  else { fail++; fails.push(name + (detail ? "｜" + detail : "")); console.log("  ✘ " + name + (detail ? "｜" + detail : "")); }
}

console.log("══════ 组1 · 数据完整性（data.js） ══════");
const D = require(path.resolve(__dirname, "../data.js"));
T("1.1 样例数 = 9", D.samples.length === 9, "实际 " + D.samples.length);
T("1.2 标准条款 ≥ 8 条", D.stdClauses.length >= 8, "实际 " + D.stdClauses.length);
T("1.3 每条样例三组标签齐全(topic/sector/riskType)", D.samples.every(s => s.tags && s.tags.topic && s.tags.sector && s.tags.riskType));
T("1.4 每条样例含 rounds 数组与 status", D.samples.every(s => Array.isArray(s.rounds) && !!s.status));
const stdIds = new Set(D.stdClauses.map(c => c.id));
T("1.5 stdCandidates 全部可回查", D.samples.every(s => (s.stdCandidates || []).every(id => stdIds.has(id))));
T("1.6 stdClauses id 唯一", stdIds.size === D.stdClauses.length);
T("1.7 标签值均在 tagDict 字典内", D.samples.every(s =>
  D.tagDict.topic.includes(s.tags.topic) && D.tagDict.sector.includes(s.tags.sector) && D.tagDict.riskType.includes(s.tags.riskType)));
const allText = JSON.stringify(D);
T("1.8 无真实企业后缀（有限公司/股份集团等仅作代号出现→检查无具体真实名）", !/腾讯|阿里|华为|京东|字节|百度/.test(allText));
T("1.9 文件头【待核】声明在源文件中", fs.readFileSync(path.resolve(__dirname, "../data.js"), "utf8").includes("自动生成教学样例，全部【待核】"));

console.log("══════ 组2 · 业务逻辑（engine.js run/draft） ══════");
const E = require(path.resolve(__dirname, "../engine.js"));
const r1 = E.run("付款与结算 违约", 5);
T("2.1 正常主题有召回", r1.results.length > 0, "召回 " + r1.results.length);
T("2.2 排序降序", r1.results.every((x, i) => i === 0 || r1.results[i - 1].score.total >= x.score.total));
T("2.3 每条 reason 含分数拆解（非裸分数）", r1.results.every(x => x.reason.includes("匹配分 =") && x.reason.includes("命中") && x.reason.includes("轮")));
T("2.4 topN 生效", E.run("付款与结算 违约", 1).results.length === 1);
T("2.5 边界主题 0 召回不报错", E.run("外星人条款专项", 5).results.length === 0);
T("2.6 空主题不崩溃", (() => { try { E.run("", 3); return true; } catch (e) { return false; } })());
T("2.7 召回项均满足『至少命中一项标签』", r1.results.every(x => x.hitTags.length >= 1));
const d1 = E.draft("C-03", "付款与结算 违约");
T("2.8 draft 含五段结构", ["一、合同要点","二、对照标准条款","三、初步问题线索","四、历史审核轨迹","五、结论建议"].every(h => d1.includes(h)));
T("2.9 draft 尾部人工确认提示", d1.includes("人工确认提示") && d1.includes("不得直接作为正式审核意见发出"));
T("2.10 draft 尾部脱敏提示", d1.includes("脱敏提示") && d1.includes("虚构代号"));
T("2.11 draft 不存在 id 给出友好提示", E.draft("C-99", "x").includes("无法生成草稿"));
T("2.12 draft 可接受 run() 结果对象作入参", E.draft(r1.results[0], "x").includes("【审核报告草稿】"));

console.log("══════ 组3 · 界面内嵌逻辑（index.html） ══════");
const html = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
const m = html.match(/<script>([\s\S]*?)<\/script>/);
const script = (function () { const h = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8"); return h.match(/<script>([\s\S]*?)<\/script>/)[1]; })();
let sandboxOk = false;
try {
  const stubEl = () => ({ addEventListener(){}, style:{}, value:"5", textContent:"", innerHTML:"", scrollIntoView(){}, appendChild(){}, removeChild(){}, click(){} });
  global.document = { getElementById: stubEl, querySelectorAll: () => [], createElement: stubEl, body: stubEl() };
  global.Blob = function(){}; global.URL = { createObjectURL: () => "blob:x", revokeObjectURL(){} };
  // 严格模式下 eval 有独立作用域，需用 vm 注入全局，等同浏览器 <script> 行为
  require("vm").runInThisContext(script, { filename: "index.html#inline" });
  const ir = run("付款与结算 违约", 3);
  T("3.1 内嵌 run 与 engine.run 同结果（id 序一致）",
    JSON.stringify(ir.map(x => x.sample.id)) === JSON.stringify(E.run("付款与结算 违约", 3).results.map(x => x.id)),
    "html:" + ir.map(x => x.sample.id) + " engine:" + E.run("付款与结算 违约", 3).results.map(x => x.id));
  T("3.2 内嵌分数与 engine 一致",
    JSON.stringify(ir.map(x => x.score)) === JSON.stringify(E.run("付款与结算 违约", 3).results.map(x => x.score.total)));
  const idft = draft("C-03", "付款与结算 违约");
  // 注：index.html 内嵌 draft 为四段简化版、engine.js 为五段完整版，全文不要求逐字一致；
  //     此处校验行为不变量等价：标题、人工确认提示、脱敏提示三者必须两边都在（【待核】口径）。
  T("3.3 两版 draft 关键不变量等价（标题/人工确认/脱敏提示）",
    idft.includes("【审核报告草稿】甲物流") && idft.includes("人工确认提示") && idft.includes("脱敏提示") &&
    d1.includes("【审核报告草稿】甲物流") && d1.includes("人工确认提示") && d1.includes("脱敏提示"),
    "index 版=四段简化，engine 版=五段完整，属已知结构差异（见报告附注）");
  T("3.4 0 命中分支返回空数组", run("外星人条款专项", 5).length === 0);
  const del = deliverDraft("C-03", "付款与结算 违约");
  T("3.5 外部动作 A1 工具：deliverDraft 导出文件名带【待人工确认】", del.ok && del.file.includes("待人工确认"));
  T("3.6 deliverDraft 未定义草稿时不抛错（null 守卫在按钮回调层）", (() => { try { deliverDraft("C-99","x"); return true; } catch(e){ return false; } })());
  sandboxOk = true;
} catch (e) { T("3.x 内嵌脚本沙箱执行", false, e.message); }

console.log("══════ 组4 · 页面结构（HTML 断言） ══════");
T("4.1 B1/B2/B3 三块注释标记齐", ["B1","B2","B3"].every(b => html.includes("═ " + b) || html.includes(b + " ·") || html.includes("id=\"" + b + "\"")));
T("4.2 下拉含 5 主题（4 可命中 + 1 边界）", (html.match(/<option/g) || []).length === 5);
T("4.3 橙色横幅文案在位", html.includes("仅草稿，需人工确认"));
T("4.4 页眉含『阶段一 · MVP』与【待核】", html.includes("阶段一 · MVP") && html.includes("教学样例【待核】"));
T("4.5 页脚含『阶段二才加 Harness 六模块』", html.includes("阶段二才加 Harness 六模块"));
T("4.6 回流区三指标 + 教学样例标注", ["风险召回率","误报率","单份审核时长"].every(k => html.includes(k)) && (html.match(/教学样例·待核/g) || []).length >= 3);
T("4.7 送外发按钮（A1）已接线", html.includes('id="deliverBtn"') && html.includes("deliverDraft("));

console.log("\n══════ 汇总 ══════");
console.log("通过 " + pass + " / 失败 " + fail);
if (fails.length) { console.log("失败明细："); fails.forEach(f => console.log("  - " + f)); }
process.exitCode = fail ? 1 : 0;
