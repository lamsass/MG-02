/**
 * MG-02 · 合同条款审查与风险提示助手 — 教学样例数据（阶段一 · 第 1 步）
 *
 * ⚠ 自动生成教学样例，全部【待核】
 * ⚠ 所有公司名、项目名、联系人均为虚构代号（前缀：甲/乙/丙/丁/戊/己 + 编号），
 *    不含任何真实企业、真实人名、真实金额与真实日期。
 * ⚠ 本文件只提供数据，不含执行逻辑、界面、护栏或评测。
 *
 * 结构说明
 *   tagDict    —— 三组召回维度（主题 / 板块 / 风险类型），检索层按标签召回用
 *   stdClauses —— 标准条款库（可复用资产），闭环第 2 步「检索」的目标集
 *   samples    —— 9 条脱敏业务样例（待审合同），每条含 id / 代号名称 / 标签 / 历史记录轮次 / 当前状态
 */

const MG02_DATA = {
  meta: {
    projectId: "MG-02",
    projectName: "合同条款审查与风险提示助手",
    owner: "集团法务 · 合同管理（共享职能）",
    version: "0.1-stage1",
    notice: "自动生成教学样例，全部【待核】",
    disclaimer: "代号均为虚构，现场按实际材料整体替换；替换后保持字段结构不变即可复用五步闭环。"
  },

  /* ───────── 标签字典：3 组维度，支撑「按主题标签召回」 ───────── */
  tagDict: {
    topic: [
      "付款与结算",
      "违约责任",
      "保密",
      "知识产权",
      "解除与终止",
      "交付与验收",
      "争议解决",
      "安全与合规"
    ],
    sector: [
      "会展板块",
      "广告板块",
      "物流板块",
      "数智板块",
      "集团通用"
    ],
    riskType: [
      "金额敞口",
      "权责失衡",
      "要件缺失",
      "流程合规"
    ]
  },

  /* ───────── 标准条款库（检索目标集，全部【待核】） ───────── */
  stdClauses: [
    {
      id: "STD-PAY-01",
      title: "标准条款·预付款与尾款结算",
      tags: { topic: "付款与结算", sector: "集团通用", riskType: "金额敞口" },
      requiredElements: ["预付比例上限", "尾款支付触发条件", "发票类型与开具时点", "逾期付款利息基准"],
      note: "预付款不得高于合同总额的 30%【待核】；尾款须在验收合格后 30 日内支付。"
    },
    {
      id: "STD-PAY-02",
      title: "标准条款·代收代付与保证金",
      tags: { topic: "付款与结算", sector: "会展板块", riskType: "金额敞口" },
      requiredElements: ["保证金退还时限", "扣款情形清单", "代收款项专户要求"],
      note: "展馆保证金须在撤展后 15 个工作日内退还【待核】。"
    },
    {
      id: "STD-BOP-01",
      title: "标准条款·违约责任的对称性要求",
      tags: { topic: "违约责任", sector: "集团通用", riskType: "权责失衡" },
      requiredElements: ["双方违约金比例对等", "损失赔偿上限", "免责情形"],
      note: "甲乙方违约金日费率差异不得超过 1 倍【待核】；赔偿上限原则上不低于合同总额。"
    },
    {
      id: "STD-BOP-02",
      title: "标准条款·承运与货物损失赔付",
      tags: { topic: "违约责任", sector: "物流板块", riskType: "权责失衡" },
      requiredElements: ["货损赔付基准", "保价条款", "索赔时效"],
      note: "未保价货物赔付上限不得低于运费 5 倍【待核】；索赔时效不少于 90 日。"
    },
    {
      id: "STD-SEC-01",
      title: "标准条款·保密义务与期限",
      tags: { topic: "保密", sector: "集团通用", riskType: "要件缺失" },
      requiredElements: ["保密信息范围界定", "保密期限", "离职/终止后存续条款", "违约金"],
      note: "保密义务应在合同终止后存续不少于 3 年【待核】。"
    },
    {
      id: "STD-IPR-01",
      title: "标准条款·成果知识产权归属",
      tags: { topic: "知识产权", sector: "广告板块", riskType: "权责失衡" },
      requiredElements: ["委托创作权属约定", "素材授权链完整性保证", "第三方侵权兜底责任"],
      note: "付款完成后著作权归委托方【待核】；乙方须保证所用素材均有授权并兜底侵权赔偿。"
    },
    {
      id: "STD-IPR-02",
      title: "标准条款·数据与系统接口授权",
      tags: { topic: "知识产权", sector: "数智板块", riskType: "安全与合规" },
      requiredElements: ["数据权属", "接口调用范围", "留存与删除义务"],
      note: "项目数据归甲方所有，乙方不得留存副本【待核】。"
    },
    {
      id: "STD-TRM-01",
      title: "标准条款·解除与终止的触发与清算",
      tags: { topic: "解除与终止", sector: "集团通用", riskType: "要件缺失" },
      requiredElements: ["单方解除情形清单", "通知期", "已发生费用结算方式", "善后义务"],
      note: "单方解除须提前 15 日书面通知【待核】。"
    },
    {
      id: "STD-DLV-01",
      title: "标准条款·交付里程碑与验收",
      tags: { topic: "交付与验收", sector: "会展板块", riskType: "流程合规" },
      requiredElements: ["里程碑清单", "验收标准可量化", "视为验收合格的默示期限上限"],
      note: "「逾期未提异议视为验收合格」的期限不得短于 10 个工作日【待核】。"
    },
    {
      id: "STD-DSP-01",
      title: "标准条款·争议解决与管辖",
      tags: { topic: "争议解决", sector: "集团通用", riskType: "流程合规" },
      requiredElements: ["协商前置期", "仲裁机构或法院唯一性", "送达地址确认"],
      note: "管辖原则上约定我方住所地法院或集团认可仲裁机构【待核】；不得同时约定仲裁与诉讼。"
    },
    {
      id: "STD-COM-01",
      title: "标准条款·反商业贿赂与合规承诺",
      tags: { topic: "安全与合规", sector: "集团通用", riskType: "流程合规" },
      requiredElements: ["廉洁承诺", "分包限制", "转包禁止"],
      note: "禁止任何形式的商业贿赂；未经书面同意不得分包【待核】。"
    },
    {
      id: "STD-COM-02",
      title: "标准条款·现场作业安全与保险",
      tags: { topic: "安全与合规", sector: "物流板块", riskType: "金额敞口" },
      requiredElements: ["安全责任划分", "最低保额", "事故报告时限"],
      note: "乙方须投保公众责任险，保额不低于人民币 100 万元【待核】。"
    }
  ],

  /* ───────── 历史审核意见库（第 5 步「出清单」可引用的经验沉淀，全部【待核】） ───────── */
  reviewHistory: [
    {
      id: "RVH-01",
      stdClauseId: "STD-PAY-01",
      topic: "付款与结算",
      times: 6,
      summary: "多板块同类合同出现过预付款比例超上限、尾款触发条件写成「对方通知后支付」的情形，法务口径统一要求改为以验收合格为触发。",
      status: "已归档"
    },
    {
      id: "RVH-02",
      stdClauseId: "STD-BOP-01",
      topic: "违约责任",
      times: 9,
      summary: "高频问题：仅约定乙方违约金、甲方逾期付款无息或费率明显偏低，属典型权责失衡，一律标红要求对等。",
      status: "已归档"
    },
    {
      id: "RVH-03",
      stdClauseId: "STD-DLV-01",
      topic: "交付与验收",
      times: 4,
      summary: "会展类项目反复出现「24 小时内不异议视为验收合格」，期限过短，口径要求不少于 10 个工作日。",
      status: "已归档"
    },
    {
      id: "RVH-04",
      stdClauseId: "STD-IPR-01",
      topic: "知识产权",
      times: 5,
      summary: "广告板块素材授权链条款常缺失第三方侵权兜底，历史已发生 2 起纠纷【待核】，标准口径列为必备要件。",
      status: "已归档"
    }
  ],

  /* ───────── 9 条脱敏业务样例（待审合同） ─────────
     字段：id / name(代号名称) / tags(3 组维度) / rounds(历史记录轮次) / status(当前状态)
  */
  samples: [
    {
      id: "C-01",
      name: "甲会展·展位搭建服务合同（脱敏样例）",
      tags: { topic: "交付与验收", sector: "会展板块", riskType: "流程合规" },
      stdCandidates: ["STD-DLV-01", "STD-PAY-01", "STD-COM-02"],
      amount: "人民币 8X 万元【待核】",
      parties: "甲方=甲会展公司，乙方=丙搭建服务公司",
      clauses: [
        { seq: 1, title: "搭期与撤展时间", text: "乙方应于布展前 2 日完成搭建，撤展于展后当日 18:00 前完成。" },
        { seq: 2, title: "验收", text: "甲方应在搭建完成后 24 小时内提出异议，逾期视为验收合格。" },
        { seq: 3, title: "付款", text: "合同签署后 5 个工作日内甲方支付预付款 5X%，尾款于展后 60 日内支付。" }
      ],
      rounds: [
        { round: 1, by: "法务A【待核】", result: "退回", note: "预付款比例超上限，尾款周期过长。" },
        { round: 2, by: "法务A【待核】", result: "待复审", note: "乙方回稿仅调整尾款周期，验收期限未改。" }
      ],
      status: "待标红",
      knownIssues: ["STD-DLV-01 默示验收期限过短", "STD-PAY-01 预付比例超上限【待核】"]
    },
    {
      id: "C-02",
      name: "乙广告·品牌视觉委托创作合同（脱敏样例）",
      tags: { topic: "知识产权", sector: "广告板块", riskType: "权责失衡" },
      stdCandidates: ["STD-IPR-01", "STD-BOP-01"],
      amount: "人民币 3X 万元【待核】",
      parties: "甲方=乙广告公司，乙方=丁设计工作室",
      clauses: [
        { seq: 1, title: "成果归属", text: "乙方交付的全部设计成果知识产权归乙方所有，甲方享有本项目范围内的使用权。" },
        { seq: 2, title: "违约责任", text: "乙方逾期交付每日按合同总额 1% 支付违约金；甲方逾期付款不承担违约责任。" },
        { seq: 3, title: "素材使用", text: "甲方自行提供的素材由甲方保证合法性。" }
      ],
      rounds: [
        { round: 1, by: "法务B【待核】", result: "退回", note: "权属与违约金均单向，需对等改写。" },
        { round: 2, by: "法务B【待核】", result: "退回", note: "新增要求：补充授权链与第三方侵权兜底。" },
        { round: 3, by: "法务C【待核】", result: "待复审", note: "回稿补充授权承诺，侵权兜底仍缺。" }
      ],
      status: "待标红",
      knownIssues: ["STD-IPR-01 权属约定倒置", "STD-IPR-01 缺第三方侵权兜底", "STD-BOP-01 违约金不对等"]
    },
    {
      id: "C-03",
      name: "甲物流·干线运输服务合同（脱敏样例）",
      tags: { topic: "违约责任", sector: "物流板块", riskType: "权责失衡" },
      stdCandidates: ["STD-BOP-02", "STD-COM-02", "STD-PAY-02"],
      amount: "人民币 2XX 万元/年【待核】",
      parties: "甲方=甲物流公司，乙方=戊运输车队",
      clauses: [
        { seq: 1, title: "货损赔付", text: "货物损毁、灭失的，乙方按该票运费的 2 倍赔偿，且不另行承担其他责任。" },
        { seq: 2, title: "保险", text: "乙方可自行决定是否投保货物运输险。" },
        { seq: 3, title: "结算", text: "月度结算，甲方于收到发票后 90 日内付款。" }
      ],
      rounds: [
        { round: 1, by: "法务D【待核】", result: "退回", note: "赔付上限过低、保险应强制。" },
        { round: 2, by: "法务D【待核】", result: "待复审", note: "乙方回稿把赔付改为运费 3 倍，仍低于标准下限。" }
      ],
      status: "待标红",
      knownIssues: ["STD-BOP-02 赔付基准不足", "STD-COM-02 保险约定为选择性", "STD-PAY-01 账期偏长【待核】"]
    },
    {
      id: "C-04",
      name: "戊数智·系统接口开发合同（脱敏样例）",
      tags: { topic: "知识产权", sector: "数智板块", riskType: "要件缺失" },
      stdCandidates: ["STD-IPR-02", "STD-SEC-01", "STD-TRM-01"],
      amount: "人民币 5X 万元【待核】",
      parties: "甲方=戊数智科技公司，乙方=己软件开发公司",
      clauses: [
        { seq: 1, title: "数据使用", text: "乙方因项目开发可访问甲方业务数据。" },
        { seq: 2, title: "保密", text: "双方对在合作中知悉的商业秘密负有保密义务。" },
        { seq: 3, title: "解除", text: "任何一方均可提前通知解除合同。" }
      ],
      rounds: [
        { round: 1, by: "法务B【待核】", result: "退回", note: "数据权属、留存删除义务全缺；保密期限与存续期未约定。" },
        { round: 2, by: "法务B【待核】", result: "待复审", note: "回稿补充数据权属，删除义务与通知期天数仍空白。" }
      ],
      status: "待标红",
      knownIssues: ["STD-IPR-02 缺留存与删除义务", "STD-SEC-01 缺保密期限/存续条款", "STD-TRM-01 通知期未定天数"]
    },
    {
      id: "C-05",
      name: "乙会展·展馆场地使用合同（脱敏样例）",
      tags: { topic: "付款与结算", sector: "会展板块", riskType: "金额敞口" },
      stdCandidates: ["STD-PAY-02", "STD-DSP-01", "STD-COM-01"],
      amount: "人民币 1XX 万元【待核】",
      parties: "甲方=乙会展公司，乙方=某展馆中心（代号·展馆甲）",
      clauses: [
        { seq: 1, title: "保证金", text: "甲方支付场地保证金 3X 万元，展后由乙方视情况退还。" },
        { seq: 2, title: "争议解决", text: "因本合同发生争议，提交 A 仲裁委员会仲裁，或向 B 地人民法院起诉。" },
        { seq: 3, title: "分包", text: "乙方可将部分保洁、安保工作交由第三方完成。" }
      ],
      rounds: [
        { round: 1, by: "法务E【待核】", result: "退回", note: "保证金退还条件模糊；仲裁与诉讼并列约定无效风险。" },
        { round: 2, by: "法务E【待核】", result: "已标红", note: "清单已出，待业务方与对方谈判。" }
      ],
      status: "已出清单",
      knownIssues: ["STD-PAY-02 退还时限缺失", "STD-DSP-01 仲裁与诉讼并存", "STD-COM-01 分包未设书面同意"]
    },
    {
      id: "C-06",
      name: "丙广告·媒介投放代理合同（脱敏样例）",
      tags: { topic: "保密", sector: "广告板块", riskType: "要件缺失" },
      stdCandidates: ["STD-SEC-01", "STD-PAY-01", "STD-BOP-01"],
      amount: "人民币 6XX 万元【待核】",
      parties: "甲方=丙广告公司，乙方=己媒介代理公司",
      clauses: [
        { seq: 1, title: "客户信息", text: "乙方为执行投放可获取甲方客户名单及投放数据。" },
        { seq: 2, title: "返点", text: "媒体返点由乙方按季度结算给甲方，具体比例见附件。" },
        { seq: 3, title: "付款", text: "甲方按实际消耗预付投放款，多退少不补。" }
      ],
      rounds: [
        { round: 1, by: "法务C【待核】", result: "退回", note: "客户信息无保密与违约金约定；返点核算口径不清。" },
        { round: 2, by: "法务C【待核】", result: "待复审", note: "回稿补充保密，未约定保密期限与违约金。" }
      ],
      status: "退回待回稿",
      knownIssues: ["STD-SEC-01 缺保密期限与违约金", "STD-PAY-01 预付结算触发条件不清"]
    },
    {
      id: "C-07",
      name: "甲物流·仓储租赁合同（脱敏样例）",
      tags: { topic: "解除与终止", sector: "物流板块", riskType: "要件缺失" },
      stdCandidates: ["STD-TRM-01", "STD-COM-02", "STD-DSP-01"],
      amount: "人民币 4X 万元/年【待核】",
      parties: "甲方=甲物流公司，乙方=丙仓储业主（代号·业主甲）",
      clauses: [
        { seq: 1, title: "提前终止", text: "甲方提前终止合同的，已付租金不予退还。" },
        { seq: 2, title: "消防与安全", text: "仓库消防设施由乙方按现状交付，日常维护由甲方负责。" },
        { seq: 3, title: "其他", text: "本合同未尽事宜双方友好协商解决。" }
      ],
      rounds: [
        { round: 1, by: "法务D【待核】", result: "退回", note: "单方终止罚则过重，缺双向解除情形与善后结算。" },
        { round: 2, by: "法务D【待核】", result: "已标红", note: "消防安全责任划分与验收交付标准同步标记。" },
        { round: 3, by: "法务A【待核】", result: "待复审", note: "第三轮复核关注协商条款是否规避管辖约定。" }
      ],
      status: "已标红",
      knownIssues: ["STD-TRM-01 缺通知期与费用结算", "STD-COM-02 安全责任划分不清", "STD-DSP-01 未约定唯一管辖"]
    },
    {
      id: "C-08",
      name: "丁会展·参会嘉宾差旅服务合同（脱敏样例）",
      tags: { topic: "争议解决", sector: "会展板块", riskType: "流程合规" },
      stdCandidates: ["STD-DSP-01", "STD-PAY-02", "STD-COM-01"],
      amount: "人民币 2X 万元【待核】",
      parties: "甲方=丁会展公司，乙方=戊差旅服务公司",
      clauses: [
        { seq: 1, title: "争议解决", text: "本合同适用中华人民共和国法律，争议提交乙方所在地人民法院管辖。" },
        { seq: 2, title: "代收票款", text: "甲方委托乙方代收参会者机票款，进入乙方运营账户统一结算。" },
        { seq: 3, title: "转委托", text: "乙方可将地接服务转由第三方履行。" }
      ],
      rounds: [
        { round: 1, by: "法务E【待核】", result: "退回", note: "管辖约定在对对方所在地；代收款项未走专户。" },
        { round: 2, by: "法务E【待核】", result: "待复审", note: "回稿改为对方总部所在地，仍非我方住所地【待核】。" }
      ],
      status: "待检索",
      knownIssues: ["STD-DSP-01 管辖非我方住所地", "STD-PAY-02 代收款项未要求专户", "STD-COM-01 转委托未设书面同意"]
    },
    {
      id: "C-09",
      name: "集团通用·咨询服务框架协议（脱敏样例）",
      tags: { topic: "违约责任", sector: "集团通用", riskType: "金额敞口" },
      stdCandidates: ["STD-BOP-01", "STD-PAY-01", "STD-SEC-01", "STD-TRM-01"],
      amount: "人民币 1X 万元【待核】",
      parties: "甲方=集团共享服务中心（代号·中心甲），乙方=乙咨询公司",
      clauses: [
        { seq: 1, title: "赔偿上限", text: "乙方对甲方的全部赔偿责任累计不超过当期服务费的 20%。" },
        { seq: 2, title: "付款", text: "报告提交后 10 个工作日内支付全部费用，不预留尾款。" },
        { seq: 3, title: "保密", text: "乙方对项目过程中知悉的信息保密至报告交付后 1 年。" }
      ],
      rounds: [
        { round: 1, by: "法务A【待核】", result: "退回", note: "赔偿上限过低；无尾款留置与验收挂钩。" },
        { round: 2, by: "法务A【待核】", result: "无差异", note: "回稿全部按标准条款修订，复核通过。" }
      ],
      status: "已闭环",
      knownIssues: []
    }
  ]
};

/* 教学样例导出（若需纯 JSON，可直接取 JSON.stringify(MG02_DATA)） */
if (typeof module !== "undefined" && module.exports) {
  module.exports = MG02_DATA;
}
