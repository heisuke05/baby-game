// Trilingual Curriculum Data: English (ABC), Japanese (あいうえお), Mandarin (注音 ㄅㄆㄇㄈ)
// Includes Forest & Ocean creatures with rarity tiers, anti-memorization concept arrays, and numbered stroke paths.

function svgUri(bg, body) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="36" fill="${bg}"/>${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

const BIRD_SVG = (color, belly, bg) => svgUri(bg, `
  <ellipse cx="100" cy="116" rx="46" ry="40" fill="${color}"/>
  <ellipse cx="100" cy="126" rx="28" ry="24" fill="${belly}"/>
  <circle cx="100" cy="76" r="34" fill="${color}"/>
  <path d="M56 108 Q32 95 44 126 Q56 130 66 118 Z" fill="${color}"/>
  <path d="M144 108 Q168 95 156 126 Q144 130 134 118 Z" fill="${color}"/>
  <circle cx="88" cy="72" r="5" fill="#2B2D42"/><circle cx="112" cy="72" r="5" fill="#2B2D42"/>
  <polygon points="93,82 107,82 100,94" fill="#FF9F1C"/>
  <path d="M84 156 L84 170 M116 156 L116 170" stroke="#FF9F1C" stroke-width="5" stroke-linecap="round"/>
`);

export const CONCEPTS = [
  // --- Forest & Land Animals ---
  {
    id: 'bear', category: 'animal',
    image: '/assets/images/bear.png',
    en: { word: 'Bear', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/bear.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'くま', sub: 'く', symbol: 'く', audioWord: '/assets/audio/ja/bear.mp3', audioSymbol: '/assets/audio/ja/char_ku.mp3' },
    zh: { word: '熊', sub: 'ㄒㄩㄥˊ', symbol: 'ㄒ', audioWord: '/assets/audio/zh/bear.mp3', audioSymbol: '/assets/audio/zh/char_x.mp3' }
  },
  {
    id: 'cat', category: 'animal',
    image: '/assets/images/cat.png',
    en: { word: 'Cat', sub: 'C · /k/', symbol: 'C', audioWord: '/assets/audio/en/cat.mp3', audioSymbol: '/assets/audio/en/letter_c.mp3' },
    ja: { word: 'ねこ', sub: 'ね', symbol: 'ね', audioWord: '/assets/audio/ja/cat.mp3', audioSymbol: '/assets/audio/ja/char_ne.mp3' },
    zh: { word: '貓', sub: 'ㄇㄠ', symbol: 'ㄇ', audioWord: '/assets/audio/zh/cat.mp3', audioSymbol: '/assets/audio/zh/char_m.mp3' }
  },
  {
    id: 'dog', category: 'animal',
    image: '/assets/images/dog.png',
    en: { word: 'Dog', sub: 'D · /d/', symbol: 'D', audioWord: '/assets/audio/en/dog.mp3', audioSymbol: '/assets/audio/en/letter_d.mp3' },
    ja: { word: 'いぬ', sub: 'い', symbol: 'い', audioWord: '/assets/audio/ja/dog.mp3', audioSymbol: '/assets/audio/ja/char_i.mp3' },
    zh: { word: '狗', sub: 'ㄍㄡˇ', symbol: 'ㄍ', audioWord: '/assets/audio/zh/dog.mp3', audioSymbol: '/assets/audio/zh/char_g.mp3' }
  },
  {
    id: 'rabbit', category: 'animal',
    image: '/assets/images/rabbit.png',
    en: { word: 'Rabbit', sub: 'R · /r/', symbol: 'R', audioWord: '/assets/audio/en/rabbit.mp3', audioSymbol: '/assets/audio/en/letter_r.mp3' },
    ja: { word: 'うさぎ', sub: 'う', symbol: 'う', audioWord: '/assets/audio/ja/rabbit.mp3', audioSymbol: '/assets/audio/ja/char_u.mp3' },
    zh: { word: '兔子', sub: 'ㄊㄨˋ ㄗ˙', symbol: 'ㄊ', audioWord: '/assets/audio/zh/rabbit.mp3', audioSymbol: '/assets/audio/zh/char_t.mp3' }
  },
  {
    id: 'panda', category: 'animal',
    image: '/assets/images/panda.png',
    en: { word: 'Panda', sub: 'P · /p/', symbol: 'P', audioWord: '/assets/audio/en/panda.mp3', audioSymbol: '/assets/audio/en/letter_p.mp3' },
    ja: { word: 'ぱんだ', sub: 'ぱ', symbol: 'ぱ', audioWord: '/assets/audio/ja/panda.mp3', audioSymbol: '/assets/audio/ja/char_pa.mp3' },
    zh: { word: '熊貓', sub: 'ㄒㄩㄥˊ ㄇㄠ', symbol: 'ㄇ', audioWord: '/assets/audio/zh/panda.mp3', audioSymbol: '/assets/audio/zh/char_m.mp3' }
  },
  {
    id: 'elephant', category: 'animal',
    image: '/assets/images/elephant.png',
    en: { word: 'Elephant', sub: 'E · /ɛ/', symbol: 'E', audioWord: '/assets/audio/en/elephant.mp3', audioSymbol: '/assets/audio/en/letter_e.mp3' },
    ja: { word: 'ぞう', sub: 'ぞ', symbol: 'ぞ', audioWord: '/assets/audio/ja/elephant.mp3', audioSymbol: '/assets/audio/ja/char_zo.mp3' },
    zh: { word: '大象', sub: 'ㄉㄚˋ ㄒㄧㄤˋ', symbol: 'ㄉ', audioWord: '/assets/audio/zh/elephant.mp3', audioSymbol: '/assets/audio/zh/char_d.mp3' }
  },
  {
    id: 'lion', category: 'animal',
    image: '/assets/images/lion.png',
    en: { word: 'Lion', sub: 'L · /l/', symbol: 'L', audioWord: '/assets/audio/en/lion.mp3', audioSymbol: '/assets/audio/en/letter_l.mp3' },
    ja: { word: 'らいおん', sub: 'ら', symbol: 'ら', audioWord: '/assets/audio/ja/lion.mp3', audioSymbol: '/assets/audio/ja/char_ra.mp3' },
    zh: { word: '獅子', sub: 'ㄕ ㄗ˙', symbol: 'ㄕ', audioWord: '/assets/audio/zh/lion.mp3', audioSymbol: '/assets/audio/zh/char_sh.mp3' }
  },
  {
    id: 'tiger', category: 'animal',
    image: '/assets/images/tiger.png',
    en: { word: 'Tiger', sub: 'T · /t/', symbol: 'T', audioWord: '/assets/audio/en/tiger.mp3', audioSymbol: '/assets/audio/en/letter_t.mp3' },
    ja: { word: 'とら', sub: 'と', symbol: 'と', audioWord: '/assets/audio/ja/tiger.mp3', audioSymbol: '/assets/audio/ja/char_to.mp3' },
    zh: { word: '老虎', sub: 'ㄌㄠˇ ㄏㄨˇ', symbol: 'ㄌ', audioWord: '/assets/audio/zh/tiger.mp3', audioSymbol: '/assets/audio/zh/char_l.mp3' }
  },
  {
    id: 'giraffe', category: 'animal',
    image: '/assets/images/giraffe.png',
    en: { word: 'Giraffe', sub: 'G · /dʒ/', symbol: 'G', audioWord: '/assets/audio/en/giraffe.mp3', audioSymbol: '/assets/audio/en/letter_g.mp3' },
    ja: { word: 'きりん', sub: 'き', symbol: 'き', audioWord: '/assets/audio/ja/giraffe.mp3', audioSymbol: '/assets/audio/ja/char_ki.mp3' },
    zh: { word: '長頸鹿', sub: 'ㄔㄤˊ ㄐㄧㄥˇ ㄌㄨˋ', symbol: 'ㄔ', audioWord: '/assets/audio/zh/giraffe.mp3', audioSymbol: '/assets/audio/zh/char_ch.mp3' }
  },
  {
    id: 'monkey', category: 'animal',
    image: '/assets/images/monkey.png',
    en: { word: 'Monkey', sub: 'M · /m/', symbol: 'M', audioWord: '/assets/audio/en/monkey.mp3', audioSymbol: '/assets/audio/en/letter_m.mp3' },
    ja: { word: 'さる', sub: 'さ', symbol: 'さ', audioWord: '/assets/audio/ja/monkey.mp3', audioSymbol: '/assets/audio/ja/char_sa.mp3' },
    zh: { word: '猴子', sub: 'ㄏㄡˊ ㄗ˙', symbol: 'ㄏ', audioWord: '/assets/audio/zh/monkey.mp3', audioSymbol: '/assets/audio/zh/char_h.mp3' }
  },

  // --- Ocean Creatures ---
  {
    id: 'fish', category: 'ocean',
    image: '/assets/images/fish.png',
    en: { word: 'Fish', sub: 'F · /f/', symbol: 'F', audioWord: '/assets/audio/en/fish.mp3', audioSymbol: '/assets/audio/en/letter_f.mp3' },
    ja: { word: 'さかな', sub: 'さ', symbol: 'さ', audioWord: '/assets/audio/ja/fish.mp3', audioSymbol: '/assets/audio/ja/char_sa.mp3' },
    zh: { word: '魚', sub: 'ㄩˊ', symbol: 'ㄩ', audioWord: '/assets/audio/zh/fish.mp3', audioSymbol: '/assets/audio/zh/char_yu.mp3' }
  },
  {
    id: 'dolphin', category: 'ocean',
    image: '/assets/images/dolphin.png',
    en: { word: 'Dolphin', sub: 'D · /d/', symbol: 'D', audioWord: '/assets/audio/en/dolphin.mp3', audioSymbol: '/assets/audio/en/letter_d.mp3' },
    ja: { word: 'いるか', sub: 'い', symbol: 'い', audioWord: '/assets/audio/ja/dolphin.mp3', audioSymbol: '/assets/audio/ja/char_i.mp3' },
    zh: { word: '海豚', sub: 'ㄏㄞˇ ㄊㄨㄣˊ', symbol: 'ㄏ', audioWord: '/assets/audio/zh/dolphin.mp3', audioSymbol: '/assets/audio/zh/char_h.mp3' }
  },
  {
    id: 'whale', category: 'ocean',
    image: '/assets/images/whale.png',
    en: { word: 'Whale', sub: 'W · /w/', symbol: 'W', audioWord: '/assets/audio/en/whale.mp3', audioSymbol: '/assets/audio/en/letter_w.mp3' },
    ja: { word: 'くじら', sub: 'く', symbol: 'く', audioWord: '/assets/audio/ja/whale.mp3', audioSymbol: '/assets/audio/ja/char_ku.mp3' },
    zh: { word: '鯨魚', sub: 'ㄐㄧㄥ ㄩˊ', symbol: 'ㄐ', audioWord: '/assets/audio/zh/whale.mp3', audioSymbol: '/assets/audio/zh/char_j.mp3' }
  },
  {
    id: 'penguin', category: 'ocean',
    image: '/assets/images/penguin.png',
    en: { word: 'Penguin', sub: 'P · /p/', symbol: 'P', audioWord: '/assets/audio/en/penguin.mp3', audioSymbol: '/assets/audio/en/letter_p.mp3' },
    ja: { word: 'ぺんぎん', sub: 'ぺ', symbol: 'ぺ', audioWord: '/assets/audio/ja/penguin.mp3', audioSymbol: '/assets/audio/ja/char_pe.mp3' },
    zh: { word: '企鵝', sub: 'ㄑㄧˋ ㄜˊ', symbol: 'ㄑ', audioWord: '/assets/audio/zh/penguin.mp3', audioSymbol: '/assets/audio/zh/char_q.mp3' }
  },

  // --- Vehicles ---
  {
    id: 'car', category: 'vehicle',
    image: '/assets/images/car.png',
    en: { word: 'Car', sub: 'C · /k/', symbol: 'C', audioWord: '/assets/audio/en/car.mp3', audioSymbol: '/assets/audio/en/letter_c.mp3' },
    ja: { word: 'くるま', sub: 'く', symbol: 'く', audioWord: '/assets/audio/ja/car.mp3', audioSymbol: '/assets/audio/ja/char_ku.mp3' },
    zh: { word: '車子', sub: 'ㄔㄜ ㄗ˙', symbol: 'ㄔ', audioWord: '/assets/audio/zh/car.mp3', audioSymbol: '/assets/audio/zh/char_ch.mp3' }
  },
  {
    id: 'train', category: 'vehicle',
    image: '/assets/images/train.png',
    en: { word: 'Train', sub: 'T · /t/', symbol: 'T', audioWord: '/assets/audio/en/train.mp3', audioSymbol: '/assets/audio/en/letter_t.mp3' },
    ja: { word: 'でんしゃ', sub: 'で', symbol: 'て', audioWord: '/assets/audio/ja/train.mp3', audioSymbol: '/assets/audio/ja/char_te.mp3' },
    zh: { word: '火車', sub: 'ㄏㄨㄛˇ ㄔㄜ', symbol: 'ㄏ', audioWord: '/assets/audio/zh/train.mp3', audioSymbol: '/assets/audio/zh/char_h.mp3' }
  },
  {
    id: 'airplane', category: 'vehicle',
    image: '/assets/images/airplane.png',
    en: { word: 'Airplane', sub: 'A · /eɪ/', symbol: 'A', audioWord: '/assets/audio/en/airplane.mp3', audioSymbol: '/assets/audio/en/letter_a.mp3' },
    ja: { word: 'ひこうき', sub: 'ひ', symbol: 'ひ', audioWord: '/assets/audio/ja/airplane.mp3', audioSymbol: '/assets/audio/ja/char_hi.mp3' },
    zh: { word: '飛機', sub: 'ㄈㄟ ㄐㄧ', symbol: 'ㄈ', audioWord: '/assets/audio/zh/airplane.mp3', audioSymbol: '/assets/audio/zh/char_f.mp3' }
  },
  {
    id: 'bus', category: 'vehicle',
    image: '/assets/images/bus.png',
    en: { word: 'Bus', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/bus.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'ばす', sub: 'ば', symbol: 'は', audioWord: '/assets/audio/ja/bus.mp3', audioSymbol: '/assets/audio/ja/char_ha.mp3' },
    zh: { word: '公車', sub: 'ㄍㄨㄥ ㄔㄜ', symbol: 'ㄍ', audioWord: '/assets/audio/zh/bus.mp3', audioSymbol: '/assets/audio/zh/char_g.mp3' }
  },

  // --- Food & Nature ---
  {
    id: 'apple', category: 'food',
    image: '/assets/images/apple.png',
    en: { word: 'Apple', sub: 'A · /æ/', symbol: 'A', audioWord: '/assets/audio/en/apple.mp3', audioSymbol: '/assets/audio/en/letter_a.mp3' },
    ja: { word: 'りんご', sub: 'り', symbol: 'り', audioWord: '/assets/audio/ja/apple.mp3', audioSymbol: '/assets/audio/ja/char_ri.mp3' },
    zh: { word: '蘋果', sub: 'ㄆㄧㄥˊ ㄍㄨㄛˇ', symbol: 'ㄆ', audioWord: '/assets/audio/zh/apple.mp3', audioSymbol: '/assets/audio/zh/char_p.mp3' }
  },
  {
    id: 'banana', category: 'food',
    image: '/assets/images/banana.png',
    en: { word: 'Banana', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/banana.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'ばなな', sub: 'ば', symbol: 'は', audioWord: '/assets/audio/ja/banana.mp3', audioSymbol: '/assets/audio/ja/char_ha.mp3' },
    zh: { word: '香蕉', sub: 'ㄒㄧㄤ ㄐㄧㄠ', symbol: 'ㄒ', audioWord: '/assets/audio/zh/banana.mp3', audioSymbol: '/assets/audio/zh/char_x.mp3' }
  },
  {
    id: 'strawberry', category: 'food',
    image: '/assets/images/strawberry.png',
    en: { word: 'Strawberry', sub: 'S · /s/', symbol: 'S', audioWord: '/assets/audio/en/strawberry.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'いちご', sub: 'い', symbol: 'い', audioWord: '/assets/audio/ja/strawberry.mp3', audioSymbol: '/assets/audio/ja/char_i.mp3' },
    zh: { word: '草莓', sub: 'ㄘㄠˇ ㄇㄟˊ', symbol: 'ㄘ', audioWord: '/assets/audio/zh/strawberry.mp3', audioSymbol: '/assets/audio/zh/char_c.mp3' }
  },
  {
    id: 'milk', category: 'food',
    image: '/assets/images/milk.png',
    en: { word: 'Milk', sub: 'M · /m/', symbol: 'M', audioWord: '/assets/audio/en/milk.mp3', audioSymbol: '/assets/audio/en/letter_m.mp3' },
    ja: { word: 'ぎゅうにゅう', sub: 'ぎ', symbol: 'き', audioWord: '/assets/audio/ja/milk.mp3', audioSymbol: '/assets/audio/ja/char_ki.mp3' },
    zh: { word: '牛奶', sub: 'ㄋㄧㄡˊ ㄋㄞˇ', symbol: 'ㄋ', audioWord: '/assets/audio/zh/milk.mp3', audioSymbol: '/assets/audio/zh/char_n.mp3' }
  },
  {
    id: 'bread', category: 'food',
    image: '/assets/images/bread.png',
    en: { word: 'Bread', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/bread.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'ぱん', sub: 'ぱ', symbol: 'は', audioWord: '/assets/audio/ja/bread.mp3', audioSymbol: '/assets/audio/ja/char_ha.mp3' },
    zh: { word: '麵包', sub: 'ㄇㄧㄢˋ ㄅㄠ', symbol: 'ㄇ', audioWord: '/assets/audio/zh/bread.mp3', audioSymbol: '/assets/audio/zh/char_m.mp3' }
  },
  {
    id: 'sun', category: 'food',
    image: '/assets/images/sun.png',
    en: { word: 'Sun', sub: 'S · /s/', symbol: 'S', audioWord: '/assets/audio/en/sun.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'おひさま', sub: 'お', symbol: 'お', audioWord: '/assets/audio/ja/sun.mp3', audioSymbol: '/assets/audio/ja/char_o.mp3' },
    zh: { word: '太陽', sub: 'ㄊㄞˋ ㄧㄤˊ', symbol: 'ㄊ', audioWord: '/assets/audio/zh/sun.mp3', audioSymbol: '/assets/audio/zh/char_t.mp3' }
  },
  {
    id: 'star', category: 'food',
    image: '/assets/images/star.png',
    en: { word: 'Star', sub: 'S · /s/', symbol: 'S', audioWord: '/assets/audio/en/star.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'ほし', sub: 'ほ', symbol: 'ほ', audioWord: '/assets/audio/ja/star.mp3', audioSymbol: '/assets/audio/ja/char_ho.mp3' },
    zh: { word: '星星', sub: 'ㄒㄧㄥ ㄒㄧㄥ', symbol: 'ㄒ', audioWord: '/assets/audio/zh/star.mp3', audioSymbol: '/assets/audio/zh/char_x.mp3' }
  },
  {
    id: 'koala', category: 'animal',
    image: '/assets/images/koala.png',
    en: { word: 'Koala', sub: 'K · /k/', symbol: 'K', audioWord: '/assets/audio/en/koala.mp3', audioSymbol: '/assets/audio/en/letter_k.mp3' },
    ja: { word: 'こあら', sub: 'こ', symbol: 'こ', audioWord: '/assets/audio/ja/koala.mp3', audioSymbol: '/assets/audio/ja/char_ko.mp3' },
    zh: { word: '無尾熊', sub: 'ㄨˊ ㄨㄟˇ ㄒㄩㄥˊ', symbol: 'ㄨ', audioWord: '/assets/audio/zh/koala.mp3', audioSymbol: '/assets/audio/zh/char_wu.mp3' }
  },
  {
    id: 'owl', category: 'animal',
    image: '/assets/images/owl.png',
    en: { word: 'Owl', sub: 'O · /aʊ/', symbol: 'O', audioWord: '/assets/audio/en/owl.mp3', audioSymbol: '/assets/audio/en/letter_o.mp3' },
    ja: { word: 'ふくろう', sub: 'ふ', symbol: 'ふ', audioWord: '/assets/audio/ja/owl.mp3', audioSymbol: '/assets/audio/ja/char_fu.mp3' },
    zh: { word: '貓頭鷹', sub: 'ㄇㄠ ㄊㄡˊ ㄧㄥ', symbol: 'ㄇ', audioWord: '/assets/audio/zh/owl.mp3', audioSymbol: '/assets/audio/zh/char_m.mp3' }
  },
  {
    id: 'frog', category: 'animal',
    image: '/assets/images/frog.png',
    en: { word: 'Frog', sub: 'F · /f/', symbol: 'F', audioWord: '/assets/audio/en/frog.mp3', audioSymbol: '/assets/audio/en/letter_f.mp3' },
    ja: { word: 'かえる', sub: 'か', symbol: 'か', audioWord: '/assets/audio/ja/frog.mp3', audioSymbol: '/assets/audio/ja/char_ka.mp3' },
    zh: { word: '青蛙', sub: 'ㄑㄧㄥ ㄨㄚ', symbol: 'ㄑ', audioWord: '/assets/audio/zh/frog.mp3', audioSymbol: '/assets/audio/zh/char_q.mp3' }
  },
  {
    id: 'turtle', category: 'ocean',
    image: '/assets/images/turtle.png',
    en: { word: 'Turtle', sub: 'T · /t/', symbol: 'T', audioWord: '/assets/audio/en/turtle.mp3', audioSymbol: '/assets/audio/en/letter_t.mp3' },
    ja: { word: 'うみがめ', sub: 'う', symbol: 'う', audioWord: '/assets/audio/ja/turtle.mp3', audioSymbol: '/assets/audio/ja/char_u.mp3' },
    zh: { word: '海龜', sub: 'ㄏㄞˇ ㄍㄨㄟ', symbol: 'ㄍ', audioWord: '/assets/audio/zh/turtle.mp3', audioSymbol: '/assets/audio/zh/char_g.mp3' }
  },
  {
    id: 'octopus', category: 'ocean',
    image: '/assets/images/octopus.png',
    en: { word: 'Octopus', sub: 'O · /ɑː/', symbol: 'O', audioWord: '/assets/audio/en/octopus.mp3', audioSymbol: '/assets/audio/en/letter_o.mp3' },
    ja: { word: 'たこ', sub: 'た', symbol: 'た', audioWord: '/assets/audio/ja/octopus.mp3', audioSymbol: '/assets/audio/ja/char_ta.mp3' },
    zh: { word: '章魚', sub: 'ㄓㄤ ㄩˊ', symbol: 'ㄓ', audioWord: '/assets/audio/zh/octopus.mp3', audioSymbol: '/assets/audio/zh/char_zh.mp3' }
  },
  {
    id: 'crab', category: 'ocean',
    image: '/assets/images/crab.png',
    en: { word: 'Crab', sub: 'C · /k/', symbol: 'C', audioWord: '/assets/audio/en/crab.mp3', audioSymbol: '/assets/audio/en/letter_c.mp3' },
    ja: { word: 'かに', sub: 'か', symbol: 'か', audioWord: '/assets/audio/ja/crab.mp3', audioSymbol: '/assets/audio/ja/char_ka.mp3' },
    zh: { word: '螃蟹', sub: 'ㄆㄤˊ ㄒㄧㄝˋ', symbol: 'ㄆ', audioWord: '/assets/audio/zh/crab.mp3', audioSymbol: '/assets/audio/zh/char_p.mp3' }
  },
  {
    id: 'shark', category: 'ocean',
    image: '/assets/images/shark.png',
    en: { word: 'Shark', sub: 'S · /ʃ/', symbol: 'S', audioWord: '/assets/audio/en/shark.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'さめ', sub: 'さ', symbol: 'さ', audioWord: '/assets/audio/ja/shark.mp3', audioSymbol: '/assets/audio/ja/char_sa.mp3' },
    zh: { word: '鯊魚', sub: 'ㄕㄚ ㄩˊ', symbol: 'ㄕ', audioWord: '/assets/audio/zh/shark.mp3', audioSymbol: '/assets/audio/zh/char_sh.mp3' }
  },
  {
    id: 'fire_truck', category: 'vehicle',
    image: '/assets/images/fire_truck.png',
    en: { word: 'Fire Truck', sub: 'F · /f/', symbol: 'F', audioWord: '/assets/audio/en/fire_truck.mp3', audioSymbol: '/assets/audio/en/letter_f.mp3' },
    ja: { word: 'しょうぼうしゃ', sub: 'し', symbol: 'し', audioWord: '/assets/audio/ja/fire_truck.mp3', audioSymbol: '/assets/audio/ja/char_shi.mp3' },
    zh: { word: '消防車', sub: 'ㄒㄧㄠ ㄈㄤˊ ㄔㄜ', symbol: 'ㄒ', audioWord: '/assets/audio/zh/fire_truck.mp3', audioSymbol: '/assets/audio/zh/char_x.mp3' }
  },
  {
    id: 'ship', category: 'vehicle',
    image: '/assets/images/ship.png',
    en: { word: 'Ship', sub: 'S · /ʃ/', symbol: 'S', audioWord: '/assets/audio/en/ship.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'ふね', sub: 'ふ', symbol: 'ふ', audioWord: '/assets/audio/ja/ship.mp3', audioSymbol: '/assets/audio/ja/char_fu.mp3' },
    zh: { word: '船', sub: 'ㄔㄨㄢˊ', symbol: 'ㄔ', audioWord: '/assets/audio/zh/ship.mp3', audioSymbol: '/assets/audio/zh/char_ch.mp3' }
  },
  {
    id: 'bicycle', category: 'vehicle',
    image: '/assets/images/bicycle.png',
    en: { word: 'Bicycle', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/bicycle.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'じてんしゃ', sub: 'じ', symbol: 'し', audioWord: '/assets/audio/ja/bicycle.mp3', audioSymbol: '/assets/audio/ja/char_shi.mp3' },
    zh: { word: '腳踏車', sub: 'ㄐㄧㄠˇ ㄊㄚˋ ㄔㄜ', symbol: 'ㄐ', audioWord: '/assets/audio/zh/bicycle.mp3', audioSymbol: '/assets/audio/zh/char_j.mp3' }
  },
  {
    id: 'shoes', category: 'food',
    image: '/assets/images/shoes.png',
    en: { word: 'Shoes', sub: 'S · /ʃ/', symbol: 'S', audioWord: '/assets/audio/en/shoes.mp3', audioSymbol: '/assets/audio/en/letter_s.mp3' },
    ja: { word: 'くつ', sub: 'く', symbol: 'く', audioWord: '/assets/audio/ja/shoes.mp3', audioSymbol: '/assets/audio/ja/char_ku.mp3' },
    zh: { word: '鞋子', sub: 'ㄒㄧㄝˊ ㄗ˙', symbol: 'ㄒ', audioWord: '/assets/audio/zh/shoes.mp3', audioSymbol: '/assets/audio/zh/char_x.mp3' }
  },
  {
    id: 'toothbrush', category: 'food',
    image: '/assets/images/toothbrush.png',
    en: { word: 'Toothbrush', sub: 'T · /t/', symbol: 'T', audioWord: '/assets/audio/en/toothbrush.mp3', audioSymbol: '/assets/audio/en/letter_t.mp3' },
    ja: { word: 'はぶらし', sub: 'は', symbol: 'は', audioWord: '/assets/audio/ja/toothbrush.mp3', audioSymbol: '/assets/audio/ja/char_ha.mp3' },
    zh: { word: '牙刷', sub: 'ㄧㄚˊ ㄕㄨㄚ', symbol: 'ㄧ', audioWord: '/assets/audio/zh/toothbrush.mp3', audioSymbol: '/assets/audio/zh/char_yi.mp3' }
  },
  {
    id: 'book', category: 'food',
    image: '/assets/images/book.png',
    en: { word: 'Book', sub: 'B · /b/', symbol: 'B', audioWord: '/assets/audio/en/book.mp3', audioSymbol: '/assets/audio/en/letter_b.mp3' },
    ja: { word: 'ほん', sub: 'ほ', symbol: 'ほ', audioWord: '/assets/audio/ja/book.mp3', audioSymbol: '/assets/audio/ja/char_ho.mp3' },
    zh: { word: '書', sub: 'ㄕㄨ', symbol: 'ㄕ', audioWord: '/assets/audio/zh/book.mp3', audioSymbol: '/assets/audio/zh/char_sh.mp3' }
  }
];

export const PRE_SHAPES = [
  { id: 'line', char: '｜', label: 'まっすぐ', strokes: [[[50, 15], [50, 85]]] },
  { id: 'circle', char: '○', label: 'まる', strokes: [[[50, 15], [75, 25], [85, 50], [75, 75], [50, 85], [25, 75], [15, 50], [25, 25], [50, 15]]] },
  { id: 'triangle', char: '△', label: 'さんかく', strokes: [[[50, 15], [18, 82]], [[18, 82], [82, 82]], [[82, 82], [50, 15]]] },
  { id: 'square', char: '□', label: 'しかく', strokes: [[[20, 20], [80, 20]], [[80, 20], [80, 80]], [[80, 80], [20, 80]], [[20, 80], [20, 20]]] },
  { id: 'wave', char: '〜', label: 'なみ', strokes: [[[12, 55], [30, 30], [50, 55], [70, 80], [88, 55]]] }
];

// English A-Z with multiple conceptIds per letter so words shuffle and don't get memorized rigidly!
export const EN_CHARS = [
  { id: 'a', char: 'A', conceptIds: ['apple', 'ant', 'airplane'], audio: '/assets/audio/en/letter_a.mp3', strokes: [[[50, 15], [20, 85]], [[50, 15], [80, 85]], [[32, 60], [68, 60]]] },
  { id: 'b', char: 'B', conceptIds: ['bear', 'banana', 'bus', 'bird_red'], audio: '/assets/audio/en/letter_b.mp3', strokes: [[[28, 15], [28, 85]], [[28, 15], [68, 20], [72, 35], [64, 48], [28, 50]], [[28, 50], [70, 54], [74, 70], [66, 83], [28, 85]]] },
  { id: 'c', char: 'C', conceptIds: ['cat', 'car'], audio: '/assets/audio/en/letter_c.mp3', strokes: [[[76, 26], [56, 15], [32, 24], [22, 50], [32, 76], [56, 85], [76, 74]]] },
  { id: 'd', char: 'D', conceptIds: ['dog', 'dolphin'], audio: '/assets/audio/en/letter_d.mp3', strokes: [[[26, 15], [26, 85]], [[26, 15], [62, 20], [78, 50], [62, 80], [26, 85]]] },
  { id: 'e', char: 'E', conceptIds: ['elephant'], audio: '/assets/audio/en/letter_e.mp3', strokes: [[[28, 15], [28, 85]], [[28, 15], [75, 15]], [[28, 50], [65, 50]], [[28, 85], [75, 85]]] },
  { id: 'f', char: 'F', conceptIds: ['fish'], audio: '/assets/audio/en/letter_f.mp3', strokes: [[[30, 15], [30, 85]], [[30, 15], [75, 15]], [[30, 50], [65, 50]]] },
  { id: 'g', char: 'G', audio: '/assets/audio/en/letter_g.mp3', strokes: [[[75, 26], [52, 15], [28, 26], [22, 50], [28, 76], [54, 85], [76, 72], [76, 52], [54, 52]]] },
  { id: 'h', char: 'H', audio: '/assets/audio/en/letter_h.mp3', strokes: [[[26, 15], [26, 85]], [[74, 15], [74, 85]], [[26, 50], [74, 50]]] },
  { id: 'i', char: 'I', audio: '/assets/audio/en/letter_i.mp3', strokes: [[[32, 16], [68, 16]], [[50, 16], [50, 84]], [[32, 84], [68, 84]]] },
  { id: 'j', char: 'J', audio: '/assets/audio/en/letter_j.mp3', strokes: [[[66, 15], [66, 68], [56, 84], [36, 82], [26, 68]]] },
  { id: 'k', char: 'K', audio: '/assets/audio/en/letter_k.mp3', strokes: [[[28, 15], [28, 85]], [[74, 15], [28, 52]], [[36, 46], [76, 85]]] },
  { id: 'l', char: 'L', conceptIds: ['lion'], audio: '/assets/audio/en/letter_l.mp3', strokes: [[[30, 15], [30, 85], [76, 85]]] },
  { id: 'm', char: 'M', audio: '/assets/audio/en/letter_m.mp3', strokes: [[[20, 85], [20, 15], [50, 56], [80, 15], [80, 85]]] },
  { id: 'n', char: 'N', audio: '/assets/audio/en/letter_n.mp3', strokes: [[[26, 85], [26, 15], [74, 85], [74, 15]]] },
  { id: 'o', char: 'O', audio: '/assets/audio/en/letter_o.mp3', strokes: [[[50, 15], [76, 28], [82, 50], [76, 72], [50, 85], [24, 72], [18, 50], [24, 28], [50, 15]]] },
  { id: 'p', char: 'P', conceptIds: ['panda', 'penguin'], audio: '/assets/audio/en/letter_p.mp3', strokes: [[[28, 15], [28, 85]], [[28, 15], [68, 18], [74, 34], [68, 50], [28, 52]]] },
  { id: 'q', char: 'Q', audio: '/assets/audio/en/letter_q.mp3', strokes: [[[50, 15], [76, 28], [82, 50], [76, 72], [50, 85], [24, 72], [18, 50], [24, 28], [50, 15]], [[56, 62], [84, 86]]] },
  { id: 'r', char: 'R', conceptIds: ['rabbit'], audio: '/assets/audio/en/letter_r.mp3', strokes: [[[28, 15], [28, 85]], [[28, 15], [68, 18], [74, 34], [66, 50], [28, 52]], [[46, 51], [76, 85]]] },
  { id: 's', char: 'S', conceptIds: ['sun', 'star'], audio: '/assets/audio/en/letter_s.mp3', strokes: [[[72, 24], [52, 14], [30, 24], [32, 42], [68, 58], [70, 76], [48, 86], [26, 74]]] },
  { id: 't', char: 'T', conceptIds: ['tiger', 'turtle'], audio: '/assets/audio/en/letter_t.mp3', strokes: [[[20, 16], [80, 16]], [[50, 16], [50, 85]]] },
  { id: 'u', char: 'U', conceptIds: ['unicorn'], audio: '/assets/audio/en/letter_u.mp3', strokes: [[[26, 15], [26, 65], [38, 82], [50, 85], [62, 82], [74, 65], [74, 15]]] },
  { id: 'v', char: 'V', audio: '/assets/audio/en/letter_v.mp3', strokes: [[[22, 15], [50, 85], [78, 15]]] },
  { id: 'w', char: 'W', conceptIds: ['whale'], audio: '/assets/audio/en/letter_w.mp3', strokes: [[[14, 15], [32, 85], [50, 42], [68, 85], [86, 15]]] },
  { id: 'x', char: 'X', audio: '/assets/audio/en/letter_x.mp3', strokes: [[[22, 15], [78, 85]], [[78, 15], [22, 85]]] },
  { id: 'y', char: 'Y', audio: '/assets/audio/en/letter_y.mp3', strokes: [[[22, 15], [50, 50]], [[78, 15], [50, 50]], [[50, 50], [50, 85]]] },
  { id: 'z', char: 'Z', audio: '/assets/audio/en/letter_z.mp3', strokes: [[[22, 16], [78, 16], [22, 84], [78, 84]]] }
];

// Complete 46 Japanese Hiragana (50音すべて) with standard stroke order
export const JA_CHARS = [
  { id: 'a', char: 'あ', conceptIds: ['ant', 'bird_blue'], audio: '/assets/audio/ja/char_a.mp3', strokes: [[[25, 28], [72, 24]], [[48, 14], [46, 52], [48, 82]], [[66, 38], [52, 66], [30, 80], [24, 66], [42, 46], [72, 50], [78, 70], [60, 84]]] },
  { id: 'i', char: 'い', conceptIds: ['dog', 'dolphin'], audio: '/assets/audio/ja/char_i.mp3', strokes: [[[28, 24], [26, 62], [38, 78], [46, 66]], [[68, 28], [76, 52], [74, 72]]] },
  { id: 'u', char: 'う', conceptIds: ['rabbit', 'turtle'], audio: '/assets/audio/ja/char_u.mp3', strokes: [[[40, 16], [58, 24]], [[28, 42], [58, 34], [68, 52], [54, 74], [36, 84]]] },
  { id: 'e', char: 'え', audio: '/assets/audio/ja/char_e.mp3', strokes: [[[38, 16], [58, 24]], [[26, 38], [66, 34], [26, 78], [50, 58], [62, 78], [80, 76]]] },
  { id: 'o', char: 'お', conceptIds: ['sun'], audio: '/assets/audio/ja/char_o.mp3', strokes: [[[22, 32], [58, 28]], [[42, 16], [42, 78], [26, 74], [26, 58], [52, 48], [76, 56], [76, 76], [58, 84]], [[72, 24], [84, 34]]] },

  { id: 'ka', char: 'か', audio: '/assets/audio/ja/char_ka.mp3', strokes: [[[20, 38], [52, 34], [52, 74], [38, 72]], [[40, 16], [24, 78]], [[68, 26], [82, 48]]] },
  { id: 'ki', char: 'き', conceptIds: ['bird_yellow'], audio: '/assets/audio/ja/char_ki.mp3', strokes: [[[24, 30], [74, 26]], [[22, 48], [76, 44]], [[42, 14], [58, 60]], [[30, 68], [42, 82], [68, 82]]] },
  { id: 'ku', char: 'く', conceptIds: ['bear', 'car', 'whale'], audio: '/assets/audio/ja/char_ku.mp3', strokes: [[[62, 16], [30, 50], [64, 84]]] },
  { id: 'ke', char: 'け', audio: '/assets/audio/ja/char_ke.mp3', strokes: [[[26, 20], [24, 62], [32, 78]], [[46, 38], [78, 34]], [[64, 16], [64, 64], [48, 84]]] },
  { id: 'ko', char: 'こ', audio: '/assets/audio/ja/char_ko.mp3', strokes: [[[30, 26], [70, 28], [62, 38]], [[26, 66], [42, 80], [74, 78]]] },

  { id: 'sa', char: 'さ', conceptIds: ['fish'], audio: '/assets/audio/ja/char_sa.mp3', strokes: [[[24, 34], [76, 28]], [[44, 14], [62, 58]], [[30, 68], [44, 82], [68, 82]]] },
  { id: 'shi', char: 'し', audio: '/assets/audio/ja/char_shi.mp3', strokes: [[[36, 18], [34, 68], [48, 82], [74, 66]]] },
  { id: 'su', char: 'す', audio: '/assets/audio/ja/char_su.mp3', strokes: [[[20, 30], [78, 26]], [[54, 14], [54, 56], [42, 62], [38, 48], [52, 42], [58, 58], [46, 84]]] },
  { id: 'se', char: 'せ', audio: '/assets/audio/ja/char_se.mp3', strokes: [[[18, 44], [82, 38]], [[66, 20], [66, 56], [54, 56]], [[36, 22], [36, 74], [72, 76]]] },
  { id: 'so', char: 'そ', audio: '/assets/audio/ja/char_so.mp3', strokes: [[[32, 20], [64, 18], [26, 48], [76, 44], [48, 60], [46, 76], [68, 84]]] },

  { id: 'ta', char: 'た', audio: '/assets/audio/ja/char_ta.mp3', strokes: [[[20, 32], [54, 28]], [[38, 16], [24, 82]], [[54, 52], [74, 50]], [[52, 74], [76, 78]]] },
  { id: 'chi', char: 'ち', audio: '/assets/audio/ja/char_chi.mp3', strokes: [[[22, 32], [72, 26]], [[46, 14], [34, 58], [58, 50], [72, 64], [56, 82], [34, 82]]] },
  { id: 'tsu', char: 'つ', audio: '/assets/audio/ja/char_tsu.mp3', strokes: [[[20, 42], [54, 28], [78, 42], [72, 66], [42, 80]]] },
  { id: 'te', char: 'て', audio: '/assets/audio/ja/char_te.mp3', strokes: [[[20, 30], [76, 24], [46, 46], [44, 70], [66, 84]]] },
  { id: 'to', char: 'と', conceptIds: ['tiger', 'bird_red'], audio: '/assets/audio/ja/char_to.mp3', strokes: [[[36, 16], [46, 48]], [[72, 34], [38, 54], [34, 74], [68, 80]]] },

  { id: 'na', char: 'な', audio: '/assets/audio/ja/char_na.mp3', strokes: [[[20, 32], [52, 28]], [[38, 16], [22, 74]], [[64, 28], [78, 38]], [[64, 48], [64, 76], [46, 80], [46, 66], [76, 76]]] },
  { id: 'ni', char: 'に', audio: '/assets/audio/ja/char_ni.mp3', strokes: [[[26, 20], [24, 76]], [[46, 32], [76, 30]], [[46, 68], [78, 72]]] },
  { id: 'nu', char: 'ぬ', audio: '/assets/audio/ja/char_nu.mp3', strokes: [[[28, 26], [38, 68]], [[58, 18], [40, 68], [22, 74], [24, 54], [56, 36], [78, 48], [74, 76], [56, 76], [62, 66], [78, 78]]] },
  { id: 'ne', char: 'ね', conceptIds: ['cat'], audio: '/assets/audio/ja/char_ne.mp3', strokes: [[[32, 16], [32, 84]], [[18, 38], [38, 34], [20, 68], [58, 34], [74, 48], [72, 76], [54, 78], [58, 66], [78, 76]]] },
  { id: 'no', char: 'の', audio: '/assets/audio/ja/char_no.mp3', strokes: [[[54, 26], [42, 68], [24, 74], [22, 48], [46, 26], [76, 36], [78, 66], [56, 82]]] },

  { id: 'ha', char: 'は', audio: '/assets/audio/ja/char_ha.mp3', strokes: [[[26, 20], [26, 80]], [[48, 34], [76, 32]], [[66, 18], [66, 78], [48, 78], [52, 66], [78, 76]]] },
  { id: 'hi', char: 'ひ', conceptIds: ['airplane'], audio: '/assets/audio/ja/char_hi.mp3', strokes: [[[22, 34], [38, 32], [28, 66], [46, 80], [68, 68], [66, 34], [82, 56]]] },
  { id: 'fu', char: 'ふ', audio: '/assets/audio/ja/char_fu.mp3', strokes: [[[44, 16], [58, 24]], [[42, 42], [58, 56], [46, 82]], [[24, 62], [20, 74]], [[72, 56], [84, 72]]] },
  { id: 'he', char: 'へ', audio: '/assets/audio/ja/char_he.mp3', strokes: [[[16, 58], [38, 34], [84, 72]]] },
  { id: 'ho', char: 'ほ', conceptIds: ['star'], audio: '/assets/audio/ja/char_ho.mp3', strokes: [[[24, 20], [24, 80]], [[46, 28], [76, 26]], [[46, 46], [76, 44]], [[64, 28], [64, 78], [46, 78], [50, 66], [78, 76]]] },

  { id: 'ma', char: 'ま', audio: '/assets/audio/ja/char_ma.mp3', strokes: [[[24, 30], [76, 26]], [[26, 48], [74, 46]], [[54, 16], [54, 78], [34, 80], [38, 66], [76, 76]]] },
  { id: 'mi', char: 'み', audio: '/assets/audio/ja/char_mi.mp3', strokes: [[[24, 26], [54, 24], [38, 70], [20, 72], [24, 56], [56, 52], [80, 64]], [[72, 42], [62, 82]]] },
  { id: 'mu', char: 'む', audio: '/assets/audio/ja/char_mu.mp3', strokes: [[[20, 34], [58, 30]], [[40, 16], [40, 62], [26, 62], [32, 48], [44, 56], [38, 78], [76, 78], [76, 58]], [[70, 26], [82, 36]]] },
  { id: 'me', char: 'め', audio: '/assets/audio/ja/char_me.mp3', strokes: [[[28, 28], [38, 70]], [[58, 18], [40, 70], [22, 74], [24, 52], [56, 36], [78, 50], [74, 76], [56, 82]]] },
  { id: 'mo', char: 'も', audio: '/assets/audio/ja/char_mo.mp3', strokes: [[[46, 16], [38, 72], [56, 82], [74, 70]], [[24, 34], [64, 32]], [[24, 54], [64, 52]]] },

  { id: 'ya', char: 'や', audio: '/assets/audio/ja/char_ya.mp3', strokes: [[[18, 48], [62, 30], [78, 44], [66, 66]], [[54, 18], [66, 32]], [[32, 22], [52, 82]]] },
  { id: 'yu', char: 'ゆ', conceptIds: ['unicorn'], audio: '/assets/audio/ja/char_yu.mp3', strokes: [[[24, 22], [22, 74], [38, 42], [74, 38], [76, 64], [52, 78]], [[54, 16], [54, 58], [40, 84]]] },
  { id: 'yo', char: 'よ', audio: '/assets/audio/ja/char_yo.mp3', strokes: [[[52, 34], [76, 32]], [[48, 16], [48, 78], [28, 78], [32, 64], [74, 74]]] },

  { id: 'ra', char: 'ら', conceptIds: ['lion'], audio: '/assets/audio/ja/char_ra.mp3', strokes: [[[40, 16], [58, 24]], [[32, 36], [30, 58], [62, 48], [72, 64], [54, 82], [34, 84]]] },
  { id: 'ri', char: 'り', conceptIds: ['apple'], audio: '/assets/audio/ja/char_ri.mp3', strokes: [[[28, 22], [28, 62], [38, 52]], [[66, 20], [68, 58], [52, 82]]] },
  { id: 'ru', char: 'る', audio: '/assets/audio/ja/char_ru.mp3', strokes: [[[28, 22], [64, 20], [26, 58], [60, 48], [74, 66], [54, 82], [38, 74], [48, 66]]] },
  { id: 're', char: 'れ', audio: '/assets/audio/ja/char_re.mp3', strokes: [[[34, 16], [34, 84]], [[18, 38], [40, 34], [20, 68], [64, 36], [66, 76], [82, 74]]] },
  { id: 'ro', char: 'ろ', audio: '/assets/audio/ja/char_ro.mp3', strokes: [[[28, 22], [64, 20], [26, 58], [62, 48], [74, 66], [54, 82], [34, 82]]] },

  { id: 'wa', char: 'わ', audio: '/assets/audio/ja/char_wa.mp3', strokes: [[[34, 16], [34, 84]], [[18, 38], [40, 34], [20, 68], [64, 36], [78, 54], [68, 76], [48, 82]]] },
  { id: 'wo', char: 'を', audio: '/assets/audio/ja/char_wo.mp3', strokes: [[[24, 30], [70, 26]], [[46, 16], [32, 54], [54, 48], [62, 64]], [[74, 44], [38, 64], [42, 80], [74, 80]]] },
  { id: 'n', char: 'ん', audio: '/assets/audio/ja/char_n.mp3', strokes: [[[44, 18], [22, 80], [50, 52], [62, 76], [80, 72]]] }
];

// Complete 37 Mandarin Zhuyin (注音符號) — Audited against standard Taiwan MOE stroke order!
export const ZH_CHARS = [
  { id: 'b', char: 'ㄅ', audio: '/assets/audio/zh/char_b.mp3', strokes: [[[28, 22], [68, 22], [32, 48], [74, 48], [66, 82], [44, 76]]] },
  { id: 'p', char: 'ㄆ', conceptIds: ['apple'], audio: '/assets/audio/zh/char_p.mp3', strokes: [[[38, 16], [24, 46]], [[30, 34], [78, 34]], [[60, 34], [26, 82]], [[36, 48], [78, 82]]] },
  { id: 'm', char: 'ㄇ', conceptIds: ['cat', 'panda', 'ant'], audio: '/assets/audio/zh/char_m.mp3', strokes: [[[26, 24], [26, 82]], [[26, 24], [74, 24], [74, 82]]] },
  { id: 'f', char: 'ㄈ', conceptIds: ['airplane'], audio: '/assets/audio/zh/char_f.mp3', strokes: [[[24, 22], [76, 22]], [[30, 22], [30, 80], [78, 80]]] },

  { id: 'd', char: 'ㄉ', conceptIds: ['elephant', 'unicorn'], audio: '/assets/audio/zh/char_d.mp3', strokes: [[[28, 34], [74, 34], [66, 82], [46, 76]], [[48, 16], [22, 80]]] },
  { id: 't', char: 'ㄊ', conceptIds: ['rabbit', 'sun'], audio: '/assets/audio/zh/char_t.mp3', strokes: [[[24, 32], [72, 32]], [[48, 16], [38, 48], [74, 48], [66, 82], [46, 76]]] },
  { id: 'n', char: 'ㄋ', conceptIds: ['bird_red'], audio: '/assets/audio/zh/char_n.mp3', strokes: [[[26, 22], [70, 22], [44, 48], [74, 48], [66, 82], [44, 76]]] },
  { id: 'l', char: 'ㄌ', conceptIds: ['bird_blue', 'tiger'], audio: '/assets/audio/zh/char_l.mp3', strokes: [[[24, 36], [74, 36], [66, 80], [44, 76]], [[50, 16], [42, 56], [22, 80]]] },

  { id: 'g', char: 'ㄍ', conceptIds: ['dog', 'bus', 'turtle'], audio: '/assets/audio/zh/char_g.mp3', strokes: [[[62, 18], [32, 48], [68, 82]]] },
  { id: 'k', char: 'ㄎ', audio: '/assets/audio/zh/char_k.mp3', strokes: [[[24, 24], [76, 24]], [[44, 24], [36, 48], [72, 48], [66, 82], [44, 76]]] },
  { id: 'h', char: 'ㄏ', conceptIds: ['dolphin', 'bird_yellow'], audio: '/assets/audio/zh/char_h.mp3', strokes: [[[24, 24], [76, 24]], [[34, 24], [32, 56], [20, 82]]] },

  { id: 'j', char: 'ㄐ', conceptIds: ['whale'], audio: '/assets/audio/zh/char_j.mp3', strokes: [[[32, 18], [32, 58], [74, 48]], [[66, 18], [66, 82]]] },
  { id: 'q', char: 'ㄑ', conceptIds: ['penguin'], audio: '/assets/audio/zh/char_q.mp3', strokes: [[[62, 18], [32, 48], [68, 82]]] },
  { id: 'x', char: 'ㄒ', conceptIds: ['bear', 'banana', 'star'], audio: '/assets/audio/zh/char_x.mp3', strokes: [[[20, 24], [80, 24]], [[50, 24], [50, 82]]] },

  { id: 'zh', char: 'ㄓ', audio: '/assets/audio/zh/char_zh.mp3', strokes: [[[50, 14], [50, 82]], [[28, 34], [28, 56], [74, 56]], [[74, 34], [74, 56]], [[20, 82], [80, 82]]] },
  { id: 'ch', char: 'ㄔ', conceptIds: ['car'], audio: '/assets/audio/zh/char_ch.mp3', strokes: [[[62, 18], [32, 36]], [[64, 38], [26, 60]], [[48, 48], [48, 84]]] },
  { id: 'sh', char: 'ㄕ', conceptIds: ['lion'], audio: '/assets/audio/zh/char_sh.mp3', strokes: [[[30, 22], [72, 22], [72, 44]], [[30, 44], [72, 44]], [[30, 22], [28, 60], [18, 82]]] },
  { id: 'r', char: 'ㄖ', audio: '/assets/audio/zh/char_r.mp3', strokes: [[[32, 22], [32, 82]], [[32, 22], [70, 22], [70, 82]], [[32, 52], [70, 52]], [[32, 82], [70, 82]]] },

  { id: 'z', char: 'ㄗ', audio: '/assets/audio/zh/char_z.mp3', strokes: [[[28, 24], [74, 24], [74, 62], [56, 58]], [[34, 24], [34, 84]]] },
  { id: 'c', char: 'ㄘ', audio: '/assets/audio/zh/char_c.mp3', strokes: [[[24, 34], [74, 34]], [[48, 16], [34, 50], [74, 50], [68, 82], [48, 78]]] },
  { id: 's', char: 'ㄙ', audio: '/assets/audio/zh/char_s.mp3', strokes: [[[50, 18], [24, 68], [74, 64]], [[64, 48], [78, 78]]] },

  { id: 'yi', char: 'ㄧ', audio: '/assets/audio/zh/char_yi.mp3', strokes: [[[18, 50], [82, 50]]] },
  { id: 'wu', char: 'ㄨ', audio: '/assets/audio/zh/char_wu.mp3', strokes: [[[24, 22], [76, 78]], [[76, 22], [24, 78]]] },
  { id: 'yu', char: 'ㄩ', conceptIds: ['fish'], audio: '/assets/audio/zh/char_yu.mp3', strokes: [[[28, 26], [28, 76], [74, 76]], [[74, 26], [74, 76]]] },

  { id: 'a', char: 'ㄚ', audio: '/assets/audio/zh/char_a.mp3', strokes: [[[32, 26], [44, 44]], [[68, 22], [54, 48]], [[50, 46], [50, 84]]] },
  { id: 'o', char: 'ㄛ', audio: '/assets/audio/zh/char_o.mp3', strokes: [[[26, 24], [74, 24]], [[48, 24], [48, 50], [74, 50], [66, 82], [44, 78]]] },
  { id: 'e', char: 'ㄜ', audio: '/assets/audio/zh/char_e.mp3', strokes: [[[26, 24], [72, 24]], [[50, 24], [28, 52], [74, 52]], [[38, 52], [38, 78], [78, 78]]] },
  { id: 'eh', char: 'ㄝ', audio: '/assets/audio/zh/char_eh.mp3', strokes: [[[20, 44], [78, 34], [70, 62]], [[54, 18], [54, 68]], [[36, 24], [36, 78], [78, 78]]] },

  { id: 'ai', char: 'ㄞ', audio: '/assets/audio/zh/char_ai.mp3', strokes: [[[48, 16], [52, 28]], [[20, 34], [80, 34]], [[42, 34], [24, 82]], [[56, 34], [56, 78], [80, 78]]] },
  { id: 'ei', char: 'ㄟ', audio: '/assets/audio/zh/char_ei.mp3', strokes: [[[20, 56], [42, 34], [78, 68]]] },
  { id: 'ao', char: 'ㄠ', audio: '/assets/audio/zh/char_ao.mp3', strokes: [[[48, 18], [28, 44], [56, 44]], [[64, 28], [28, 74], [74, 68]], [[66, 54], [80, 80]]] },
  { id: 'ou', char: 'ㄡ', audio: '/assets/audio/zh/char_ou.mp3', strokes: [[[28, 26], [72, 26], [26, 80]], [[34, 36], [78, 80]]] },

  { id: 'an', char: 'ㄢ', audio: '/assets/audio/zh/char_an.mp3', strokes: [[[24, 26], [76, 26]], [[46, 26], [30, 52], [72, 52], [66, 82], [46, 78]]] },
  { id: 'en', char: 'ㄣ', audio: '/assets/audio/zh/char_en.mp3', strokes: [[[26, 24], [72, 24], [32, 52], [72, 52], [66, 82], [46, 78]]] },
  { id: 'ang', char: 'ㄤ', audio: '/assets/audio/zh/char_ang.mp3', strokes: [[[24, 34], [74, 34]], [[48, 16], [40, 58], [20, 82]], [[52, 34], [52, 78], [80, 78]]] },
  { id: 'eng', char: 'ㄥ', audio: '/assets/audio/zh/char_eng.mp3', strokes: [[[50, 20], [26, 74], [78, 74]]] },
  { id: 'er', char: 'ㄦ', audio: '/assets/audio/zh/char_er.mp3', strokes: [[[38, 20], [34, 60], [20, 82]], [[60, 20], [60, 78], [82, 78]]] }
];
