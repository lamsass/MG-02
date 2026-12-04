/**
 * MG-02 · 合同条款审查与风险提示助手 — 业务逻辑层（阶段一 · 第 2 步）
 *
 * ⚠ 自动生成教学样例，全部【待核】
 * ⚠ 纯浏览器可跑的 JavaScript：不装包、不联网、不接任何外部工具。
 * ⚠ 本步只有两个干净的业务函数：run(业务主题, 返回几条) / draft(某一条, 主题)。
 *    没有置信度阈值、没有转人工工单、没有检查点、没有留痕日志、没有界面。
 *
 * 依赖：先于本文件加载第 1 步的 data.js（全局常量 MG02_DATA）。
 *
 * 用法（浏览器）：
 *   <script src="data.js"></script>
 *   <script src="engine.js"></script>
 *   MG02_ENGINE.run("付款与结算 违约", 5)   // → { results:[{...含 score+reason}], ... }
 *   MG02_ENGINE.draft(结果对象或id, "付款与结算 违约")  // → 审核报告草稿（字符串）
 */

(function (global) {
  "use strict";

  /* ── 数据源：浏览器里取全局 MG02_DATA；Node 环境（仅用于本地跑通校验）取 require ── */
  var DATA = (typeof MG02_DATA !== "undefined") ? MG02_DATA : undefined;
  if (!DATA && typeof module !== "undefined" && typeof require === "function") {
    try { DATA = require("./data.js"); } catch (e) { /* 浏览器路径忽略 */ }
  }

  /* ══════════════════════════════════════════════════════════
     1) 建标签 —— 业务主题关键词 × 样例属性标签
     ══════════════════════════════════════════════════════════
     做法（教学示意，【待核】）：
     - 把主题串按常见分隔（空格、逗号、顿号、"的"、"和/与/及"）切成关键词；
     - 关键词与样例 tags 的三组维度值做「互相包含」匹配
       （"付款" ⊂ "付款与结算" 算命中；整词相等也算命中）；
     - 命中集合 hitTags 同时记下命中的维度（topic/sector/riskType），供理由引用。
  */
  function extractKeywords(topicText) {
    if (!topicText) return [];
    return topicText
      .split(/[\s,，、;；\/的]+|(?:和|与|及|或)+/)
      .map(function (w) { return w.trim(); })
      .filter(function (w) { return w.length >= 2; }) // 单字太碎，容易误命中【待核】
      .concat([topicText.trim()]);                    // 整串本身也当一个关键词
  }

  function matchTags(sample, keywords) {
    var hits = []; // [{dim, tag, via}]
    var dims = ["topic", "sector", "riskType"];
    dims.forEach(function (dim) {
      var tagVal = sample.tags && sample.tags[dim];
      if (!tagVal) return;
      for (var i = 0; i < keywords.length; i++) {
        var kw = keywords[i];
        if (tagVal.indexOf(kw) !== -1 || kw.indexOf(tagVal) !== -1) {
          hits.push({ dim: dim, tag: tagVal, via: kw });
          break; // 每个维度最多记一次，防重复计分【待核】
        }
      }
    });
    return hits;
  }

  /* ══════════════════════════════════════════════════════════
     2) 召回 —— 标签至少命中一项才进结果
     ══════════════════════════════════════════════════════════ */

  /* ══════════════════════════════════════════════════════════
     3) 排序 —— 匹配分 = 命中标签数×10 + 历史轮次×2 + 状态分
        ⚠⚠ 以下权重与状态分全部是【教学示意】，不是业务方给的口径，
           真实权重须与法务口径对齐后替换。【待核】
     ══════════════════════════════════════════════════════════ */
  var WEIGHT_TAG_HIT = 10;    // 每命中一个维度标签 +10  【待核·教学示意】
  var WEIGHT_ROUND = 2;       // 历史每多一轮审核 +2（轮次多=问题反复，更值得看）【待核·教学示意】
  var STATUS_POINTS = {       // 状态分：越处于"待处理"前端的状态分越高  【待核·教学示意】
    "待检索": 4,
    "待标红": 3,
    "退回待回稿": 2,
    "已标红": 2,
    "已出清单": 1,
    "已闭环": 0
  };
  var STATUS_DEFAULT = 1;     // 未知状态给个保底分  【待核】

  function scoreOf(sample, hitTags) {
    var rounds = (sample.rounds || []).length;
    var st = (STATUS_POINTS[sample.status] !== undefined)
      ? STATUS_POINTS[sample.status] : STATUS_DEFAULT;
    return {
      tagScore: hitTags.length * WEIGHT_TAG_HIT,
      roundScore: rounds * WEIGHT_ROUND,
      statusScore: st,
      total: hitTags.length * WEIGHT_TAG_HIT + rounds * WEIGHT_ROUND + st
    };
  }

  /* ══════════════════════════════════════════════════════════
     4) 理由 —— 一条人话，说清"为什么是它"
     ══════════════════════════════════════════════════════════ */
  var DIM_CN = { topic: "条款主题", sector: "所属板块", riskType: "风险类型" };

  function reasonFor(sample, hitTags, sc) {
    var tagsTxt = hitTags.map(function (h) {
      return DIM_CN[h.dim] + "「" + h.tag + "」";
    }).join("、");
    var rounds = (sample.rounds || []).length;
    var lastRound = rounds ? sample.rounds[rounds - 1] : null;
    var parts = [];
    parts.push("命中 " + hitTags.length + " 项标签：" + tagsTxt +
      "（关键词：" + hitTags.map(function (h) { return h.via; }).filter(unique).join("、") + "）");
    parts.push("历史审核 " + rounds + " 轮" +
      (lastRound ? "，最近一轮结论「" + lastRound.result + "」" : "，暂无记录"));
    parts.push("当前状态「" + sample.status + "」");
    parts.push("匹配分 = 标签 " + sc.tagScore + " + 轮次 " + sc.roundScore +
      " + 状态 " + sc.statusScore + " = " + sc.total);
    return parts.join("；") + "。";
  }

  function unique(v, i, arr) { return arr.indexOf(v) === i; }

  /* ══════════════════════════════════════════════════════════
     对外函数 1：run(业务主题, 返回几条)
     流程：建标签 → 召回（≥1 命中） → 打分排序 → 取前 N → 每条带理由
  ══════════════════════════════════════════════════════════ */
  function run(topicText, topN) {
    if (!DATA) throw new Error("未找到 MG02_DATA，请先加载 data.js");
    var n = (typeof topN === "number" && topN > 0) ? Math.floor(topN) : 5; // 默认 5 条【待核】
    var keywords = extractKeywords(topicText);

    var recalled = DATA.samples
      .map(function (s) {
        var hits = matchTags(s, keywords);
        if (hits.length === 0) return null;            // 硬要求：至少命中一项标签
        var sc = scoreOf(s, hits);
        return {
          id: s.id,
          name: s.name,
          tags: s.tags,
          status: s.status,
          rounds: (s.rounds || []).length,
          hitTags: hits,
          score: sc,
          reason: reasonFor(s, hits, sc)
        };
      })
      .filter(function (x) { return x !== null; })
      .sort(function (a, b) { return b.score.total - a.score.total; }) // 同分不分先后，教学示意【待核】
      .slice(0, n);

    return {
      topic: topicText,
      keywords: keywords.slice(0, -1), // 去掉末尾附带的整串，仅展示用
      recalledCount: recalled.length,
      notice: "打分规则为教学示意，全部【待核】",
      results: recalled
    };
  }

  /* ══════════════════════════════════════════════════════════
     对外函数 2：draft(某一条, 主题) → 审核报告草稿
     "某一条"可传：样例 id（如 "C-03"）/ run() 结果对象 / 原始样例对象
  ══════════════════════════════════════════════════════════ */
  function findSample(ref) {
    if (!DATA) throw new Error("未找到 MG02_DATA，请先加载 data.js");
    var id = (typeof ref === "string") ? ref : (ref && ref.id);
    for (var i = 0; i < DATA.samples.length; i++) {
      if (DATA.samples[i].id === id) return DATA.samples[i];
    }
    return null;
  }

  function findStd(ids) {
    var out = [];
    (ids || []).forEach(function (id) {
      DATA.stdClauses.forEach(function (c) { if (c.id === id) out.push(c); });
    });
    return out;
  }

  function draft(ref, topicText) {
    var s = findSample(ref);
    if (!s) return "未找到编号为「" + (ref && ref.id ? ref.id : ref) + "」的样例，无法生成草稿。";

    var stds = findStd(s.stdCandidates);
    var lines = [];

    lines.push("【审核报告草稿】" + s.name);
    lines.push("业务主题：" + (topicText || "（未指定）") + "　|　样例编号：" + s.id + "　|　当前状态：" + s.status);
    lines.push("");
    lines.push("一、合同要点");
    lines.push("　· 当事双方：" + s.parties + "【待核】");
    lines.push("　· 合同金额：" + s.amount);
    lines.push("　· 属性标签：" + s.tags.topic + " / " + s.tags.sector + " / " + s.tags.riskType);

    lines.push("");
    lines.push("二、对照标准条款（共 " + stds.length + " 条进入比对范围）");
    stds.forEach(function (c) {
      lines.push("　· " + c.id + "《" + c.title + "》——必备要件：" + c.requiredElements.join("、"));
    });

    lines.push("");
    lines.push("三、初步问题线索（待逐条比对确认）");
    if (s.knownIssues && s.knownIssues.length) {
      s.knownIssues.forEach(function (k) { lines.push("　· " + k); });
    } else {
      lines.push("　· 暂无已知问题线索，本轮仍按标准要件逐项复核。");
    }

    lines.push("");
    lines.push("四、历史审核轨迹（共 " + (s.rounds || []).length + " 轮）");
    (s.rounds || []).forEach(function (r) {
      lines.push("　· 第 " + r.round + " 轮（" + r.by + "）：" + r.result + "——" + r.note);
    });

    lines.push("");
    lines.push("五、结论建议（草拟，未定稿）");
    lines.push("　· 建议按上述标准条款逐条出具标红意见后，再交业务方与合同相对方沟通。【待核】");

    lines.push("");
    lines.push("———");
    lines.push("⚠ 人工确认提示：本草稿由教学逻辑自动生成，仅为初稿参考；"
      + "全部风险认定、条款取舍与对外表述，须经经办法务人工逐条确认后方可使用，不得直接作为正式审核意见发出。");
    lines.push("⚠ 脱敏提示：本文所含公司名称、当事人、金额、日期均为虚构代号与占位值，"
      + "全部【待核】；接入真实材料前请整体替换，并注意真实合同的保密与数据合规要求。");

    return lines.join("\n");
  }

  /* ── 导出 ── */
  var MG02_ENGINE = { run: run, draft: draft };
  global.MG02_ENGINE = MG02_ENGINE;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = MG02_ENGINE;
  }

})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
