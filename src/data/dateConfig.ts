/**
 * 约会信息配置
 * 邀请人可在此处自定义约会详情
 */
export interface DateConfig {
  inviter: string;
  invitee: string;
  inviteDate: string;
  time: string;
  content: string;
  customLocation: string;
  customFood: string;
  closingMessage: string;
  signature: string;
  amapKey: string;
}

export interface FoodOption {
  id: string;
  name: string;
  emoji: string;
}

export interface LocationOption {
  id: string;
  name: string;
  emoji: string;
}

export interface TimeOption {
  id: string;
  name: string;
  emoji: string;
}

export const dateConfig: DateConfig = {
  inviter: "你的他",
  invitee: "最爱的你",
  inviteDate: "2026.07.18",
  time: "2026年7月20日（周日）\n下午 5:30",
  content: "一起吃顿好吃的，然后慢慢散步聊聊天～",
  customLocation: "你说了算，我都听你的",
  customFood: "你选你选，我请客！",
  closingMessage: "已经开始期待见到你了",
  signature: "想和你一起吃饭的 · 他",
  amapKey: "9198f4a68f4290a6f34fcf63a3024bc3",
};

export const foodOptions: FoodOption[] = [
  { id: "pizza", name: "披萨", emoji: "🍕" },
  { id: "sushi", name: "寿司", emoji: "🍣" },
  { id: "hotpot", name: "火锅", emoji: "🍲" },
  { id: "bbq", name: "烧肉", emoji: "🍖" },
  { id: "dimSum", name: "早茶", emoji: "🥟" },
  { id: "ramen", name: "拉面", emoji: "🍜" },
  { id: "malatang", name: "麻辣烫", emoji: "🥘" },
  { id: "crayfish", name: "小龙虾", emoji: "🦞" },
  { id: "other", name: "其他", emoji: "🍱" },
];

export const locationOptions: LocationOption[] = [
  { id: "cafe", name: "咖啡馆", emoji: "☕" },
  { id: "restaurant", name: "餐厅", emoji: "🍽️" },
  { id: "cinema", name: "电影院", emoji: "🎬" },
  { id: "park", name: "公园", emoji: "🌳" },
  { id: "mall", name: "商场", emoji: "🛍️" },
  { id: "beach", name: "海边", emoji: "🏖️" },
  { id: "gallery", name: "展览馆", emoji: "🖼️" },
  { id: "myPlace", name: "我家附近", emoji: "🏠" },
  { id: "bookstore", name: "书店", emoji: "📚" },
  { id: "creativePark", name: "文创园", emoji: "🎨" },
  { id: "sunset", name: "日落观景台", emoji: "🌅" },
  { id: "nightMarket", name: "夜市", emoji: "🌃" },
  { id: "escapeRoom", name: "密室逃脱", emoji: "🔍" },
  { id: "catCafe", name: "猫咖", emoji: "🐱" },
  { id: "museum", name: "博物馆", emoji: "🏛️" },
  { id: "artMuseum", name: "美术馆", emoji: "🎭" },
  { id: "rooftop", name: "天台酒吧", emoji: "🌌" },
  { id: "other", name: "其他", emoji: "📍" },
];

export const timeOptions: TimeOption[] = [
  { id: "morning", name: "上午", emoji: "🌅" },
  { id: "noon", name: "中午", emoji: "☀️" },
  { id: "afternoon", name: "下午", emoji: "🌤️" },
  { id: "evening", name: "傍晚", emoji: "🌇" },
  { id: "night", name: "晚上", emoji: "🌙" },
  { id: "lateNight", name: "深夜", emoji: "✨" },
  { id: "weekend", name: "周末全天", emoji: "🎉" },
  { id: "youDecide", name: "你定时间", emoji: "⏰" },
];

/**
 * 拒绝按钮俏皮提示文案
 */
export const rejectMessages: string[] = [
  "再想想嘛~",
  "真的要拒绝我吗？",
  "不可以哦！",
  "哼，不许拒绝！",
  "再点我也没用~",
  "你舍得吗？❤",
  "我不管，你只能接受！",
  "拒绝无效，重新考虑一下？",
  "小傻瓜，怎么会想拒绝我呢~",
  "答案只有一个：接受 ❤",
];
