export function getCafeRealtimeStatus(cafe) {
  if (cafe.isClosedPermanent) {
    return { label: '永久歇業', isOpenNow: false, tone: 'permanent' };
  }
  if (cafe.isClosedTemp) {
    return { label: '暫時關閉', isOpenNow: false, tone: 'closed' };
  }

  const match = cafe.hours.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) {
    return { label: '營業中', isOpenNow: true, tone: 'open' };
  }

  const openH = parseInt(match[1], 10);
  const openM = parseInt(match[2], 10);
  const closeH = parseInt(match[3], 10);
  const closeM = parseInt(match[4], 10);

  const now = new Date();
  const curTotalM = now.getHours() * 60 + now.getMinutes();
  const openTotalM = openH * 60 + openM;
  let closeTotalM = closeH * 60 + closeM;

  if (closeTotalM <= openTotalM) {
    closeTotalM += 24 * 60;
  }

  let checkCurrent = curTotalM;
  if (curTotalM < openTotalM && curTotalM + 24 * 60 < closeTotalM) {
    checkCurrent += 24 * 60;
  }

  const isOpen = checkCurrent >= openTotalM && checkCurrent < closeTotalM;
  return isOpen
    ? { label: '營業中', isOpenNow: true, tone: 'open' }
    : { label: '休息中', isOpenNow: false, tone: 'closed' };
}

export const COFFEE_QUOTES = [
  '「歇斯底里是崩潰 底裡歇斯是美味」',
  '「你遇強則強 我玉米濃湯」',
  '「你善於理解 我鱔魚意麵」',
  '「夜路走多了 總匯三明治」',
  '「感冒不能吃什麼？鋼琴」',
  '「一山還有一山高 雞蛋還有雞蛋糕」',
  '「無心插柳柳橙汁」',
];

export const GOOGLE_MAPS_LIST_URL =
  'https://www.google.com/maps/@/data=!3m1!4b1!4m2!11m1!2sgG_1LwZ8Se2fYnqCun_QKw';

export const THREADS_AUTHOR_URL =
  'https://www.threads.net/@mag__art_/post/C2GQVKvyxQk';

export const HERO_CAFE_IMAGE = `${import.meta.env.BASE_URL}images/hero_cafe_counter.jpg`;
export const HERO_COMMUNITY_IMAGE = `${import.meta.env.BASE_URL}images/hero_community_table.jpg`;
export const MASCOT_BEAR_IMAGE = `${import.meta.env.BASE_URL}images/bear_mascot_nobg.png`;
export const BUTTON_BEAR_IMAGE = `${import.meta.env.BASE_URL}images/bear_button_nobg.png`;
export const CAFE_BUTTON_GIF = `${import.meta.env.BASE_URL}images/bear_cafe_button.gif`;
export const COMMUNITY_BUTTON_GIF = `${import.meta.env.BASE_URL}images/bear_community_button.gif`;
export const MUSCLE_BEAR_IMAGE = `${import.meta.env.BASE_URL}images/bear_muscle_nobg.png`;
export const CRYING_BEAR_IMAGE = `${import.meta.env.BASE_URL}images/bear_crying.png`;
export const CHECKLIST_COMPLETE_GIF = `${import.meta.env.BASE_URL}images/bear_checklist_complete.gif`;
export const DANCING_BEAR_TRANSITION_GIF = `${import.meta.env.BASE_URL}images/bear_dancing_nobg.gif`;
export const POST_LATTE_IMAGE = `${import.meta.env.BASE_URL}images/post_latte_art.jpg`;
export const POST_NIGHT_IMAGE = `${import.meta.env.BASE_URL}images/post_night_study.jpg`;

export const GUIDE_CHECKLIST = [
  {
    id: 'item_charger',
    category: '隨身物品',
    title: '充電器/行充',
    description: '',
  },
  {
    id: 'item_earphones',
    category: '隨身物品',
    title: '耳機',
    description: '',
  },
  {
    id: 'item_keys',
    category: '隨身物品',
    title: '鑰匙',
    description: '',
  },
  {
    id: 'item_phone',
    category: '隨身物品',
    title: '手機',
    description: '',
  },
  {
    id: 'item_wallet',
    category: '隨身物品',
    title: '錢包',
    description: '',
  },
  {
    id: 'item_laptop',
    category: '隨身物品',
    title: '筆電',
    description: '',
  },
  {
    id: 'item_cup',
    category: '隨身物品',
    title: '環保杯',
    description: '',
  },
];

export const REGIONS = [
  '全部地區',
  '雙北捷運市區',
  '基隆地區',
  '桃園地區',
  '新竹地區',
  '台中地區',
  '嘉義/彰化',
  '台南地區',
  '高雄地區',
  '東部地區',
];

export const FILTER_TAGS = [
  '不限時',
  '有插座',
  '適合讀書工作',
  '安靜專注',
  '深夜營業',
  '店貓/寵物友善',
  '正餐鹹食',
];

export const PRICE_RANGES = ['全部價位', '$1-200', '$200-400', '$1-400', '$400-600'];
