// Trilingual Kids Songs & Animated Musical Stories
// Notes use MIDI-like frequencies for gentle Web Audio music-box playback

const NOTE = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
};

export const SONGS = [
  {
    id: 'twinkle',
    emoji: '🌟',
    scene: 'starry',
    title: {
      en: 'Twinkle Twinkle Little Star',
      ja: 'きらきらぼし',
      zh: '小星星 (ㄒㄧㄠˇ ㄒㄧㄥ ㄒㄧㄥ)'
    },
    tempoMs: 420,
    melody: [
      NOTE.C4, NOTE.C4, NOTE.G4, NOTE.G4, NOTE.A4, NOTE.A4, NOTE.G4, 0,
      NOTE.F4, NOTE.F4, NOTE.E4, NOTE.E4, NOTE.D4, NOTE.D4, NOTE.C4, 0,
      NOTE.G4, NOTE.G4, NOTE.F4, NOTE.F4, NOTE.E4, NOTE.E4, NOTE.D4, 0,
      NOTE.G4, NOTE.G4, NOTE.F4, NOTE.F4, NOTE.E4, NOTE.E4, NOTE.D4, 0
    ],
    lyrics: {
      en: [
        'Twinkle, twinkle, little star,',
        'How I wonder what you are!',
        'Up above the world so high,',
        'Like a diamond in the sky!'
      ],
      ja: [
        'きらきら ひかる おそらの ほしよ',
        'まばたき しては みんなを みてる',
        'きらきら ひかる おそらの ほしよ'
      ],
      zh: [
        '一閃一閃亮晶晶，',
        '滿天都是小星星，',
        '掛在天上放光明，',
        '好像許多小眼睛！'
      ]
    }
  },
  {
    id: 'tigers',
    emoji: '🐯',
    scene: 'tigers',
    title: {
      en: 'Two Little Tigers',
      ja: '2ひきの とらさん',
      zh: '兩隻老虎 (ㄌㄧㄤˇ ㄓ ㄌㄠˇ ㄏㄨˇ)'
    },
    tempoMs: 360,
    melody: [
      NOTE.C4, NOTE.D4, NOTE.E4, NOTE.C4, NOTE.C4, NOTE.D4, NOTE.E4, NOTE.C4,
      NOTE.E4, NOTE.F4, NOTE.G4, 0, NOTE.E4, NOTE.F4, NOTE.G4, 0,
      NOTE.G4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.C4,
      NOTE.G4, NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4, NOTE.C4,
      NOTE.C4, NOTE.G4, NOTE.C4, 0
    ],
    lyrics: {
      zh: [
        '兩隻老虎，兩隻老虎，跑得快，跑得快！',
        '一隻沒有耳朵，一隻沒有尾巴，',
        '真奇怪！真奇怪！'
      ],
      ja: [
        '2ひきの とらが はしるよ はやい！',
        'おみみが ないよ しっぽも ないよ',
        'ふしぎだね！おもしろいね！'
      ],
      en: [
        'Two little tigers, running so fast!',
        'One has no ears, one has no tail,',
        'How funny! Look at them go!'
      ]
    }
  },
  {
    id: 'bus',
    emoji: '🚌',
    scene: 'bus',
    title: {
      en: 'The Wheels on the Bus',
      ja: 'バスの うた',
      zh: '快樂小巴士 (ㄎㄨㄞˋ ㄌㄜˋ ㄒㄧㄠˇ ㄅㄚ ㄕˋ)'
    },
    tempoMs: 380,
    melody: [
      NOTE.C4, NOTE.F4, NOTE.F4, NOTE.F4, NOTE.F4, NOTE.A4, NOTE.C5, NOTE.A4, NOTE.F4, 0,
      NOTE.G4, NOTE.E4, NOTE.C4, 0, NOTE.C5, NOTE.A4, NOTE.F4, 0,
      NOTE.C4, NOTE.F4, NOTE.F4, NOTE.F4, NOTE.F4, NOTE.A4, NOTE.C5, NOTE.A4, NOTE.F4, 0
    ],
    lyrics: {
      en: [
        'The wheels on the bus go round and round,',
        'Round and round, round and round!',
        'The wheels on the bus go round and round,',
        'All through the town!'
      ],
      ja: [
        'おおきな バスの タイヤが くるくる',
        'くるくる まわるよ まちの なか！',
        'プップー！クラクション ならして すすむよ'
      ],
      zh: [
        '巴士的輪子轉呀轉，轉呀轉，',
        '叭叭叭！大家一起搭巴士，',
        '開開心心去郊遊！'
      ]
    }
  },
  {
    id: 'butterfly',
    emoji: '🦋',
    scene: 'meadow',
    title: {
      en: 'Little Butterfly',
      ja: 'ちょうちょう',
      zh: '蝴蝶飛飛 (ㄏㄨˊ ㄉㄧㄝˊ ㄈㄟ ㄈㄟ)'
    },
    tempoMs: 400,
    melody: [
      NOTE.G4, NOTE.E4, NOTE.E4, 0, NOTE.F4, NOTE.D4, NOTE.D4, 0,
      NOTE.C4, NOTE.D4, NOTE.E4, NOTE.F4, NOTE.G4, NOTE.G4, NOTE.G4, 0,
      NOTE.G4, NOTE.E4, NOTE.E4, NOTE.E4, NOTE.F4, NOTE.D4, NOTE.D4, 0,
      NOTE.C4, NOTE.E4, NOTE.G4, NOTE.G4, NOTE.E4, 0
    ],
    lyrics: {
      ja: [
        'ちょうちょう ちょうちょう なのはに とまれ',
        'なのはに あいたら さくらに とまれ',
        'さくらの はなの はなから はなへ'
      ],
      en: [
        'Butterfly, butterfly, flutter so bright,',
        'Dancing on flowers in warm sunny light!'
      ],
      zh: [
        '蝴蝶飛呀飛，飛到花朵上，',
        '紅花和黃花，大家一起玩！'
      ]
    }
  }
];
