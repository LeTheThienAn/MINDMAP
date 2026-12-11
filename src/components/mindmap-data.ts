const rawBranches = [
  { id: 'overview', title: 'Business overview', en: 'Company profile', color: 'red', side: 'left', y: 180, icon: 'building', items: [
    { title: 'EROC · Founded in 2018', detail: 'EROC operates in e-commerce. The founding year of 2018 is reported by Lazada Brand Wiki and has not been independently verified.' },
    { title: 'Shenzhen, China', detail: 'EROC is headquartered in Shenzhen. Eroc Commerce (Shenzhen) Co., Ltd. manages brand development, manufacturing and e-commerce operations.' },
    { title: 'New Commerce · Vietnam', detail: 'New Commerce Co., Ltd. operates EROC in Vietnam. Its affiliated entity is Eroc Commerce Co., Ltd.' },
  ] },
  { id: 'vision', title: 'Vision & positioning', en: 'Brand direction', color: 'green', side: 'left', y: 430, icon: 'compass', items: [
    { title: 'Connecting brands & technology', detail: 'Connect brands, technology and consumers through effective e-commerce solutions and products with practical value.' },
    { title: 'Southeast Asian ecosystem', detail: 'Mission: become a leading e-commerce ecosystem in Southeast Asia, connecting operations, brand development and distribution for sustainable growth.' },
    { title: 'Affordable price · Smart features', detail: 'The report team proposes a mid-range positioning: “Affordable Price – Smart Features – Convenient Design”. This is the team’s proposal, not a verified company statement.' },
  ] },
  { id: 'model', title: 'Business model', en: 'Revenue & markets', color: 'gold', side: 'left', y: 680, icon: 'chart', items: [
    { title: 'B2C · Direct sales', detail: 'Sell technology, home appliances and personal-care devices directly to end consumers.' },
    { title: 'Multichannel distribution', detail: 'Distribution through the website, e-commerce marketplaces and technology retailers. Revenue comes from eroc.vn, Shopee, TikTok Shop and retail partners.' },
    { title: '5 operating markets', detail: 'China, Malaysia, Vietnam, the Philippines and Indonesia.' },
  ] },
  { id: 'products', title: 'Product portfolio', en: 'Products & categories', color: 'green', side: 'right', y: 180, icon: 'gift', items: [
    { title: 'Projectors & entertainment', detail: 'Projectors: EROC MAX (Full HD), MEGA, Master, Flip, Flip Plus, NEO and Magic Ultra. Compact audio and entertainment device: EROC Monet.' },
    { title: 'Home & personal care', detail: 'DIY Capybara mini fans and transparent high-speed fans; Eroc Air hair dryers. Electric shavers: Magnet, Mechanic, Camerist, Magic Stone, EROC Mini and Traveller.' },
    { title: 'Charging accessories', detail: 'Power banks, charging adapters, charging cables and fast-charging stations.' },
  ] },
  { id: 'channels', title: 'Digital touchpoints', en: 'Channels & connections', color: 'red', side: 'right', y: 430, icon: 'network', items: [
    { title: 'Website · Shopee · TikTok Shop', detail: 'eroc.vn presents products and supports direct sales. Shopee supports search, comparison and purchases. TikTok Shop supports livestreams, short videos, KOCs and affiliate marketing. The document reports that TikTok Shop accounts for 50.6% of shaver sales across four marketplaces; the scope and date of this figure should be considered.' },
    { title: 'Facebook · YouTube', detail: 'Facebook: brand communication and customer engagement. YouTube: product design, features and user experience videos.' },
    { title: 'Technology retail network', detail: 'CellphoneS, Hoàng Hà Mobile, FPT Shop and Mac Center. Product search results appear for Thế Giới Di Động and Điện Máy Xanh, but the detailed pages have not been verified. Lazada presence is recorded in the Philippines; the Vietnam store needs verification.' },
  ] },
  { id: 'competition', title: 'Competitive landscape', en: 'Competitors by category', color: 'gold', side: 'right', y: 680, icon: 'flag', items: [
    { title: 'Projectors · Mini fans', detail: 'Projectors: Xiaomi, Wanbo and KAW. Mini fans: Xiaomi, Jisulife and Goojodoq.' },
    { title: 'Hair dryers · Shavers', detail: 'Hair dryers: Philips, Xiaomi/Showsee, Dreame and Sunhouse. Shavers: ENCHEN, Xiaomi, FLYCO, Philips and Panasonic.' },
    { title: 'Charging accessories', detail: 'Baseus, Ugreen and Xiaomi.' },
  ] },
] as const;

export type Color = 'red' | 'green' | 'gold';
export type IconKey = 'building' | 'compass' | 'chart' | 'gift' | 'network' | 'flag';
export type Item = { id: string; title: string; detail: string };
export type Branch = { id: string; title: string; en: string; color: Color; side: 'left' | 'right'; icon: IconKey; items: Item[] };
export type Legend = { red: string; green: string; gold: string };
export type MapData = { centerKicker: string; centerTitle: string; centerDetail: string; branches: Branch[]; tag?: string; legend?: Legend; origin?: 'ai' };
export const defaultLegend: Legend = { red: 'Company & channels', green: 'Value & products', gold: 'Business & markets' };

export const defaultData: MapData = {
  centerKicker: 'CHAPTER 01',
  centerTitle: 'Business & E-CRM Overview',
  centerDetail: 'Chapter 1 · Objective: understand EROC’s business and identify E-CRM issues to investigate. This mindmap summarizes your document, which does not yet include a detailed E-CRM analysis.',
  branches: rawBranches.map(b => ({
    id: b.id, title: b.title, en: b.en, color: b.color, side: b.side, icon: b.icon,
    items: b.items.map((it, i) => ({ id: `${b.id}-${i + 1}`, title: it.title, detail: it.detail })),
  })),
};

export type MindmapDetail = { title: string; detail: string; color: string };

