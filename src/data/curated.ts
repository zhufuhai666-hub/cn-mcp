// 人工精修层：只覆盖词库里最值得细说的头部词条，其余词条直接用上游释义
// 字段说明：emotion 情感色彩、risk 冒犯风险（低/中/高）、en 英文翻译建议、example 用法例句
export interface CuratedExtra {
  emotion: string;
  risk: "低" | "中" | "高";
  en: string;
  example?: string;
}

// 键统一小写（中文不受影响），与 slang_lookup 的归一化规则一致
export const CURATED: Record<string, CuratedExtra> = {
  "爱你老己": {
    emotion: "亲昵、自嘲",
    risk: "低",
    en: "love yourself, but make it a meme",
    example: "别卷了，先爱一下老己。",
  },
  "精神下班": {
    emotion: "调侃",
    risk: "低",
    en: "clocked out in spirit",
    example: "会还有一个小时，我已经精神下班了。",
  },
  "紫薯精": {
    emotion: "贬义、调侃",
    risk: "中",
    en: "the office villain in a purple uniform",
    example: "活又甩过来了，紫薯精准时上线。",
  },
  "豆包型人格": {
    emotion: "调侃",
    risk: "低",
    en: "chatbot personality — agreeable on the surface, vague underneath",
    example: "问他吃什么永远是都行，豆包型人格实锤。",
  },
  "夯爆了": {
    emotion: "夸赞",
    risk: "低",
    en: "absolutely slaps",
    example: "这版设计夯爆了。",
  },
  "背手负鼠": {
    emotion: "自嘲",
    risk: "低",
    en: "hands-behind-back opossum — the patron saint of slacking off",
    example: "往工位一杵，背手负鼠本鼠。",
  },
  "酱板鸭": {
    emotion: "调侃",
    risk: "低",
    en: "a cured duck gone rogue (absurd AI-drama character)",
    example: "这剧情比酱板鸭还离谱。",
  },
  "城巴佬": {
    emotion: "自嘲、调侃",
    risk: "中",
    en: "city bumpkin — clueless about rural life",
    example: "麦苗韭菜都分不清，我真是个城巴佬。",
  },
  "蒸蚌": {
    emotion: "夸赞",
    risk: "低",
    en: "shrimply the best (真棒, via sound-alike)",
    example: "这波临场发挥，蒸蚌。",
  },
  "老来得己": {
    emotion: "自嘲、感慨",
    risk: "低",
    en: "found myself late in life",
    example: "三十五岁才开始早睡，算老来得己。",
  },
  "我的身材很曼妙": {
    emotion: "幽默",
    risk: "低",
    en: "my figure is fabulous — the confident non-answer",
    example: "问体重？我的身材很曼妙。",
  },
  "我杀猪养你啊": {
    emotion: "亲昵、搞笑",
    risk: "低",
    en: "I'll butcher a pig and provide for you (deadpan confession)",
    example: "毕业别慌，我杀猪养你啊。",
  },
  "Emily你个恋爱脑": {
    emotion: "调侃",
    risk: "低",
    en: "Emily, you hopeless romantic",
    example: "为见一面跨三个区，Emily你个恋爱脑。",
  },
  "不要向牛舌低头": {
    emotion: "幽默",
    risk: "低",
    en: "don't bow to the beef tongue (misread slogan)",
    example: "再难也别向牛舌低头。",
  },
  "伦敦未必有我忧郁": {
    emotion: "自嘲",
    risk: "低",
    en: "London's gloom has nothing on mine",
    example: "下雨天发这条，伦敦未必有我忧郁。",
  },
  "低山臭水遇知音": {
    emotion: "亲昵",
    risk: "低",
    en: "kindred spirits united by lowbrow taste",
    example: "你俩笑点一模一样，低山臭水遇知音。",
  },
  "我又贪了": {
    emotion: "自嘲",
    risk: "低",
    en: "I got greedy again",
    example: "说好只买一件，我又贪了。",
  },
  "进城办事": {
    emotion: "中性、调侃",
    risk: "低",
    en: "heading into town to run errands",
    example: "周末进城办事，顺便逛逛。",
  },
  "ai牛马": {
    emotion: "自嘲",
    risk: "低",
    en: "AI beast of burden",
    example: "周报先让 AI 牛马写个初稿。",
  },
  "deepseek一下": {
    emotion: "中性",
    risk: "低",
    en: "just DeepSeek it",
    example: "这题不会，先 DeepSeek 一下。",
  },
  "主理人": {
    emotion: "调侃",
    risk: "低",
    en: "self-appointed founder of a one-person operation",
    example: "摆摊卖烤肠，人称主理人。",
  },
  "那咋了": {
    emotion: "摆烂、反问",
    risk: "低",
    en: "so what?",
    example: "迟到十分钟？那咋了。",
  },
};