export interface Volume {
  id: string;
  number: string;
  title: string;
  total: number;
  description: string;
  placeholder: string;
  course: number;
}

export const volumes: Volume[] = [
  {
    id: "workflow",
    number: "01",
    title: "全流程",
    total: 10,
    description: "拿一套真实业务数据，从问题定义一路做到看板与复盘。",
    placeholder: "动手之前，先把问题问对",
    course: 1,
  },
  {
    id: "cognition",
    number: "02",
    title: "认知",
    total: 6,
    description: "先分清工具边界，再决定从哪里开始。",
    placeholder: "Power BI 和 Excel 到底差在哪",
    course: 2,
  },
  {
    id: "cleaning",
    number: "03",
    title: "清洗",
    total: 10,
    description: "把一行一条记录的前提重新建立起来。",
    placeholder: "合并单元格、日期类型与缺失值",
    course: 2,
  },
  {
    id: "modeling",
    number: "04",
    title: "建模",
    total: 10,
    description: "让表之间的关系和计算口径稳定下来。",
    placeholder: "关系、度量值与口径",
    course: 2,
  },
  {
    id: "visualization",
    number: "05",
    title: "可视化",
    total: 8,
    description: "先回答问题，再选择图表和排版。",
    placeholder: "从问题选择图表",
    course: 2,
  },
  {
    id: "delivery",
    number: "06",
    title: "落地",
    total: 6,
    description: "从一次分析，走向可以重复交付的报表。",
    placeholder: "刷新、发布与交付",
    course: 2,
  },
  {
    id: "projects",
    number: "07",
    title: "项目",
    total: 2,
    description: "一份可以拿去谈客户的样品：诊断报告 + 服务说明与报价。",
    placeholder: "销售结构诊断报告（样品）",
    course: 3,
  },
];

export const plannedTotal = volumes.reduce((sum, v) => sum + v.total, 0);

export const volumeOf = (category: string) =>
  volumes.find((v) => v.title === category);
