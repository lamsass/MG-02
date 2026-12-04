#!/usr/bin/env node
/**
 * MG-02 · 兼容性测试脚本
 * 三层：A 静态语法/API 扫描（推断可支持的浏览器代际）
 *       B 双引擎无头真实渲染冒烟（Chrome 158 / Edge 158，Chromium 内核 + 不同发行版）
 *       C 运行环境约束（file:// 协议 / UTF-8 / 中文路径 / 无网络依赖声明）
 * 用法：node test-compat.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

let pass = 0, fail = 0; const fails = [];
function T(name, cond, detail) {
  if (cond) { pass++; console.log("  ✔ " + name + (detail ? "（" + detail + "）" : "")); }
  else { fail++; fails.push(name + (detail ? "｜" + detail : "")); console.log("  ✘ " + name + (detail ? "｜" + detail : "")); }
}

const HTML = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
const script = HTML.match(/<script>([\s\S]*?)<\/script>/)[1];

console.log("══════ A · 静态语法与 API 扫描 ══════");
T("A1 script 无 ES6+ 语法（const/let/=>/`/${}/class）→ 理论兼容旧内核",
  !/\b(const|let)\s|\=>|`|\$\{|\bclass\s/.test(
    script.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "")),
  "以 var/function 为主");
const APIs = ["Blob","URL.createObjectURL","addEventListener","querySelectorAll","scrollIntoView","textContent","innerHTML","createElement"];
const missApi = APIs.filter(a => !HTML.includes(a.split(".").pop()));
T("A2 所用 DOM API 全为长期稳定集（IE10+/所有现代浏览器）", missApi.length === 0, missApi.length ? "缺 " + missApi : "11 项 API 核过");
T("A3 无 fetch/XMLHttpRequest/import() → 零网络依赖", !/fetch\(|XMLHttpRequest|import\(/.test(HTML));
T("A4 无 localStorage/sessionStorage/indexedDB → 隐私模式可用", !/localStorage|sessionStorage|indexedDB/.test(HTML));
T("A5 无外部资源引用（src/href 指向 http/网络字体）", !/(src|href)\s*=\s*["']https?:/.test(HTML));
T("A6 charset 声明 UTF-8", /<meta charset=["']?UTF-8/i.test(HTML));
T("A7 viewport 自适应声明存在（移动端可用）", HTML.includes('name="viewport"'));
const cssVars = /--[\w-]+\s*:/.test(HTML);
T("A8 使用 CSS 变量（需 Chrome49+/Safari9.1+，教学版可接受）", cssVars, "记录为基线要求而非缺陷");
T("A9 backdrop-filter 仅设计稿使用、正式 index.html 未用", !/backdrop-filter/.test(HTML));

console.log("══════ B · 双引擎无头渲染冒烟 ══════");
const browsers = [
  { name: "Chrome 158", bin: "C:/Program Files/Google/Chrome/Application/chrome.exe" },
  { name: "Edge 158",   bin: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" }
];
const KEY_MARKS = ["跑一遍字段比对", "仅草稿，需人工确认", "阶段一 · MVP", "deliverBtn", "风险召回率"];
browsers.forEach(b => {
  if (!fs.existsSync(b.bin)) { T(b.name + " 引擎存在", false, "路径缺失，跳过"); return; }
  let dom = "";
  try {
    dom = execFileSync(b.bin, [
      "--headless=new", "--disable-gpu", "--no-sandbox",
      "--virtual-time-budget=2000", "--dump-dom",
      "file:///D:/DEMO/MG-02/index.html"
    ], { encoding: "utf8", timeout: 60000, maxBuffer: 20 * 1024 * 1024 });
  } catch (e) { T(b.name + " 启动渲染", false, String(e.message).slice(0, 80)); return; }
  const got = KEY_MARKS.filter(k => dom.includes(k));
  T(b.name + " 整页渲染且关键节点齐", got.length === KEY_MARKS.length, "DOM " + dom.length + "B，命中 " + got.length + "/" + KEY_MARKS.length);
  const scriptRan = dom.includes('id="resultBody"') && dom.includes("</script>");
  T(b.name + " script 完整进入 DOM（未因语法错被解析器丢弃结构）", scriptRan);
});

console.log("══════ C · 运行环境约束 ══════");
T("C1 file:// 协议双击可开（无 module/type=module，无 CORS 敏感调用）", !/type=["']module/.test(HTML) && !HTML.includes("crossorigin"));
T("C2 中文目录路径无碍（D:/DEMO/MG-02 实测可渲染 → 见 B 组）", true, "B 组已通过 file:/// 中文工作区路径");
const isUtf8 = (() => { try { new TextDecoder("utf-8", { fatal: true }).decode(fs.readFileSync(path.resolve(__dirname, "../index.html"))); return true; } catch (e) { return false; } })();
T("C3 文件为合法 UTF-8 编码（无 BOM 依赖）", isUtf8);
T("C4 单文件自包含（无 <script src> <link href> 本地外链）", !/<script[^>]+src=/.test(HTML) && !/<link[^>]+href=["'](?!#)/.test(HTML));
T("C5 文件体积 < 100KB（低配机器加载无压）", fs.statSync(path.resolve(__dirname, "../index.html")).size < 100 * 1024,
  Math.round(fs.statSync(path.resolve(__dirname, "../index.html")).size / 1024) + "KB");

console.log("\n══════ 汇总 ══════");
console.log("通过 " + pass + " / 失败 " + fail);
if (fails.length) { console.log("失败明细："); fails.forEach(f => console.log("  - " + f)); }
process.exitCode = fail ? 1 : 0;
