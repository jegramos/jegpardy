import type { Board, FinalQuestion } from './schema'

type Sample = {
  id: string
  name: string
  final: FinalQuestion
  /** Each category lists [question, answer, hint?] from easiest to hardest. */
  categories: Record<string, [question: string, answer: string, hint?: string][]>
}

const SAMPLES: Sample[] = [
  {
    id: 'sample-pinoy-party',
    name: 'Sample: Pinoy party',
    final: {
      topic: 'Pinoy sa Olympics 🥇',
      question: 'Sino ang kauna-unahang Pilipinong nanalo ng gintong medalya sa Olympics?',
      answer: 'Hidilyn Diaz (weightlifting, Tokyo 2020)',
    },
    categories: {
      'Kain na! 🍽️': [
        ['Anong ulam ang karne na niluto sa suka, toyo, bawang at paminta?', 'Adobo'],
        ['Anong prutas ang madalas gamiting pampaasim sa sinigang?', 'Sampalok'],
        [
          'Anong panghimagas ang may dinurog na yelo, gatas at sari-saring sahog?',
          'Halo-halo',
          'Dalawang beses inulit ang pangalan',
        ],
        ['Anong halamang-ugat na kulay lila ang ginagawang halaya?', 'Ube'],
        ['Anong isda ang itinuturing na pambansang isda ng Pilipinas?', 'Bangus'],
      ],
      'Saan ’to? 🗺️': [
        ['Ano ang kabisera ng Pilipinas?', 'Maynila (Manila)'],
        ['Saang probinsya makikita ang Chocolate Hills?', 'Bohol'],
        ['Saang lungsod sa bundok ipinagdiriwang ang Panagbenga?', 'Baguio'],
        ['Ano ang pinakamataas na bundok sa Pilipinas?', 'Bundok Apo (Mount Apo)'],
        ['Saang probinsya makikita ang Banaue Rice Terraces?', 'Ifugao'],
      ],
      'Kasaysayan 📜': [
        ['Sino ang sumulat ng Noli Me Tangere?', 'José Rizal'],
        ['Anong petsa ang Araw ng Kalayaan ng Pilipinas?', 'Hunyo 12'],
        ['Sinong pinuno ng Mactan ang lumaban kay Magellan?', 'Lapulapu'],
        ['Sino ang tinatawag na Ama ng Himagsikang Pilipino?', 'Andrés Bonifacio'],
        ['Anong taon nangyari ang People Power Revolution sa EDSA?', '1986'],
      ],
      'Hayop at kalikasan 🌿': [
        ['Anong hayop ang katulong ng magsasaka sa pag-aararo?', 'Kalabaw'],
        ['Ano ang pambansang bulaklak ng Pilipinas?', 'Sampaguita'],
        ['Anong maliit na hayop sa Bohol ang may napakalaking mata?', 'Tarsier'],
        ['Anong agila ang pambansang ibon ng Pilipinas?', 'Philippine eagle (haribon)'],
        [
          'Anong pinakamalaking isda sa mundo ang nakikita sa Donsol, Sorsogon?',
          'Butanding (whale shark)',
        ],
      ],
      'Bugtong 🤔': [
        ['Isang prinsesa, nakaupo sa tasa.', 'Kasoy', 'Isang prutas'],
        ['Hindi hari, hindi pari, ang suot ay sari-sari.', 'Sampayan (tama rin ang paruparo)'],
        ['Heto na si Kaka, bubuka-bukaka.', 'Gunting (tama rin ang palaka)'],
        ['May puno, walang bunga; may dahon, walang sanga.', 'Sandok'],
        ['May katawan, walang mukha; walang mata, lumuluha.', 'Kandila'],
      ],
    },
  },
  {
    id: 'sample-quick-game',
    name: 'Sample: Quick game',
    final: {
      topic: 'Animals that fly 🪽',
      question: 'What is the only mammal that can truly fly?',
      answer: 'The bat',
    },
    categories: {
      'Animals 🐙': [
        ['How many legs does a spider have?', 'Eight'],
        ['What is the largest animal that has ever lived?', 'The blue whale'],
        ['How many hearts does an octopus have?', 'Three'],
      ],
      'Around the world 🌏': [
        ['What is the capital of Japan?', 'Tokyo'],
        ['Which country is shaped like a boot?', 'Italy'],
        ['What is the longest river in South America?', 'The Amazon'],
      ],
      'Science 🔬': [
        ['What planet is known as the Red Planet?', 'Mars'],
        ['What gas do plants take in from the air to make food?', 'Carbon dioxide', 'Two words'],
        ['What is the hardest natural substance?', 'Diamond'],
      ],
    },
  },
]

/** Boards to try on the first visit. Their ids are fixed so links keep working. */
export function sampleBoards(): Board[] {
  return SAMPLES.map(({ id, name, final, categories }) => ({
    id,
    name,
    final,
    // Not the host's work yet, so it doesn't need a backup.
    updatedAt: 0,
    columns: Object.entries(categories).map(([category, cards], column) => ({
      id: `${id}-${column}`,
      category,
      cards: cards.map(([question, answer, hint], row) => ({
        points: (row + 1) * 100,
        question,
        answer,
        ...(hint && { hint }),
      })),
    })),
  }))
}
