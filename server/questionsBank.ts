import type { DifficultyMode, RawAnswerEntry, RawQuestion } from '../shared/types.ts';
import { Q_BIH } from './data/q_bih.ts';
import { Q_GEO } from './data/q_geo.ts';
import { Q_SPORT } from './data/q_sport.ts';
import { Q_HRANA } from './data/q_hrana.ts';
import { Q_PRIRODA } from './data/q_priroda.ts';
import { Q_KULTURA } from './data/q_kultura.ts';
import { Q_SVAKODNEVICA } from './data/q_svakodnevica.ts';
import { Q_TEHNO } from './data/q_tehno.ts';
import { Q_HISTORIJA } from './data/q_historija.ts';
import { Q_ASOCIJACIJE } from './data/q_asocijacije.ts';
import { Q_TEZA } from './data/q_teza.ts';

export interface ProcessedAnswer {
  rank: number;
  label: string;
  km: number;
  isBomb: boolean;
  normalizedVariants: string[];
}

export interface ProcessedQuestion {
  id: number;
  category: string;
  prompt: string;
  difficulty: 'classic' | 'hard';
  answers: ProcessedAnswer[];
  maxBaseKm: number;
}

const RAW_QUESTIONS: RawQuestion[] = [
  ...Q_BIH,
  ...Q_GEO,
  ...Q_SPORT,
  ...Q_HRANA,
  ...Q_PRIRODA,
  ...Q_KULTURA,
  ...Q_SVAKODNEVICA,
  ...Q_TEHNO,
  ...Q_HISTORIJA,
  ...Q_ASOCIJACIJE,
  ...Q_TEZA,
];

// Bosnian + English-aware normalization: removes diacritics, punctuation, extra spaces
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/č/g, 'c')
    .replace(/ć/g, 'c')
    .replace(/đ/g, 'dj')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/['"`´’.,!?()\-_/\\:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Common Bosnian + English synonyms & shortcuts for instant 0ms matching
const GLOBAL_SYNONYMS: Record<string, string[]> = {
  // Countries & geography (BS + EN)
  'bosna i hercegovina': ['bih', 'bosna', 'bosnia', 'bosnia and herzegovina'],
  'sjedinjene americke drzave': ['sad', 'amerika', 'usa', 'united states', 'america'],
  'sad': ['usa', 'united states', 'america', 'sjedinjene americke drzave', 'amerika'],
  'velika britanija': ['uk', 'engleska', 'britanija', 'united kingdom', 'great britain', 'britain', 'england'],
  'njemačka': ['germany', 'njemacka', 'deutschland'],
  'njemacka': ['germany', 'deutschland'],
  'francuska': ['france'],
  'italija': ['italy'],
  'spanija': ['spain', 'espanja'],
  'portugal': ['portugalska'],
  'hrvatska': ['croatia'],
  'srbija': ['serbia'],
  'crna gora': ['montenegro'],
  'slovenija': ['slovenia'],
  'svicarska': ['svajcarska', 'switzerland', 'swiss'],
  'austrija': ['austria'],
  'madjarska': ['hungary'],
  'ceska': ['czech republic', 'czechia'],
  'slovacka': ['slovakia'],
  'poljska': ['poland'],
  'rumunija': ['romania'],
  'bugarska': ['bulgaria'],
  'grcka': ['greece'],
  'turska': ['turkey', 'turkiye'],
  'rusija': ['russia'],
  'bjelorusija': ['belarus'],
  'moldavija': ['moldova'],
  'holandija': ['nizozemska', 'netherlands', 'holland'],
  'belgija': ['belgium'],
  'svedska': ['sweden'],
  'norveska': ['norway'],
  'danska': ['denmark'],
  'finska': ['finland'],
  'island': ['iceland'],
  'irska': ['ireland'],
  'egipat': ['egypt'],
  'maroko': ['morocco'],
  'tunis': ['tunisia'],
  'alzir': ['algeria'],
  'juzna afrika': ['south africa'],
  'kenija': ['kenya'],
  'nigerija': ['nigeria'],
  'etiopija': ['ethiopia'],
  'kina': ['china'],
  'indija': ['india'],
  'juzna koreja': ['south korea', 'korea'],
  'sjeverna koreja': ['north korea'],
  'indonezija': ['indonesia'],
  'filipini': ['philippines'],
  'tajland': ['thailand'],
  'vijetnam': ['vietnam'],
  'meksiko': ['mexico'],
  'kolumbija': ['colombia'],
  'cile': ['chile'],
  'ekvador': ['ecuador'],
  'venecuela': ['venezuela'],
  'urugvaj': ['uruguay'],
  'paragvaj': ['paraguay'],
  'kanada': ['canada'],
  'australija': ['australia'],
  'kipar': ['cyprus', 'cipar'],
  'litvanija': ['lithuania'],
  'latvija': ['latvia', 'letonija'],
  'estonija': ['estonia'],
  'gruzija': ['georgia'],
  'azerbejdzan': ['azerbaijan'],
  'kazahstan': ['kazakhstan'],
  'armenija': ['armenia', 'jermenija'],
  'uzbekistan': ['uzbekistan'],
  'luksemburg': ['luxembourg'],
  'monako': ['monaco'],
  'singapur': ['singapore'],
  'andora': ['andorra'],
  'mozambik': ['mozambique'],
  'sicilija': ['sicily'],
  'sardinija': ['sardinia'],
  'korzika': ['corsica'],
  'kreta': ['crete'],
  'maldivi': ['maldives'],
  'havaji': ['hawaii'],
  'evropa': ['europe', 'europa'],
  'azija': ['asia'],
  'afrika': ['africa'],
  'sjeverna amerika': ['north america'],
  'juzna amerika': ['south america'],
  'antarktik': ['antarctica'],
  'tihi': ['pacific', 'tihi okean', 'pacific ocean'],
  'atlantski': ['atlantic', 'atlantski okean', 'atlantic ocean'],
  'indijski': ['indian', 'indijski okean', 'indian ocean'],
  'arkticki': ['arctic', 'arctic ocean'],
  'bec': ['vienna', 'wien'],
  'rim': ['rome', 'roma'],
  'pariz': ['paris'],
  'prag': ['prague'],
  'budimpesta': ['budapest'],
  'beograd': ['belgrade'],
  'atina': ['athens'],
  'varasava': ['warsaw'],
  'minhen': ['munich'],
  'keljn': ['cologne', 'koln'],
  'firenca': ['florence'],
  'venecija': ['venice'],
  'napulj': ['naples'],
  'new york': ['njujork', 'nyc'],
  'los angeles': ['la'],
  'dunav': ['danube'],
  'rajna': ['rhine'],
  'temza': ['thames'],
  'nil': ['nile'],
  'bazelski': ['basel'],
  'bazel': ['basel'],
  'bavarska': ['bavaria'],
  'saksonija': ['saxony'],
  'tiringija': ['thuringia'],

  // Sports & clubs
  'barcelona': ['barsa', 'barca', 'barselona'],
  'real madrid': ['real'],
  'manchester united': ['man utd', 'united', 'mancester junajted'],
  'manchester city': ['city', 'man city', 'mancester siti'],
  'atletico madrid': ['atletiko', 'atletico'],
  'borussia dortmund': ['dortmund', 'bvb'],
  'bayer leverkusen': ['leverkusen', 'leverkuzen'],
  'zeljeznicar': ['zeljo'],
  'zrinjski': ['zrinjski mostar'],
  'fk sarajevo': ['sarajevo'],
  'lionel messi': ['messi', 'mesi'],
  'cristiano ronaldo': ['ronaldo', 'cr7'],
  'luka modric': ['modric'],
  'edin dzeko': ['dzeko', 'dijamant'],
  'miralem pjanic': ['pjanic'],
  'jusuf nurkic': ['nurkic'],
  'dzanan musa': ['musa'],
  'mirza delibasic': ['delibasic', 'kindje'],
  'novak djokovic': ['djokovic', 'nole'],
  'rafael nadal': ['nadal', 'rafa'],
  'roger federer': ['federer'],
  'michael jordan': ['jordan', 'mj'],
  'lebron james': ['lebron'],
  'kobe bryant': ['kobe', 'brajant'],
  'nikola jokic': ['jokic'],
  'luka doncic': ['doncic'],
  'fudbal': ['nogomet', 'football', 'soccer'],
  'kosarka': ['basket', 'basketball'],
  'odbojka': ['volleyball'],
  'rukomet': ['handball'],
  'tenis': ['tennis'],
  'vaterpolo': ['water polo'],
  'plivanje': ['swimming'],
  'boks': ['boxing'],
  'skijanje': ['skiing'],
  'sah': ['chess'],
  'golman': ['goalkeeper', 'keeper'],
  'napadac': ['striker', 'forward'],

  // People, arts, culture
  'dino merlin': ['merlin'],
  'halid beslic': ['halid'],
  'bijelo dugme': ['dugme'],
  'dubioza kolektiv': ['dubioza'],
  'zdravko colic': ['colic', 'cola'],
  'oliver dragojevic': ['oliver'],
  'tose proeski': ['tose'],
  'ivo andric': ['andric'],
  'mesa selimovic': ['selimovic'],
  'mak dizdar': ['dizdar'],
  'nikola tesla': ['tesla'],
  'albert einstein': ['einstein', 'ajnstajn'],
  'isaac newton': ['newton', 'njutn'],
  'leonardo da vinci': ['da vinci', 'leonardo'],
  'pablo picasso': ['picasso', 'pikaso'],
  'vincent van gogh': ['van gogh', 'van gog'],
  'isijavanje': ['the shining', 'shining'],
  'paklena narandza': ['a clockwork orange', 'clockwork orange'],
  'klub boraca': ['fight club'],
  'sedam': ['se7en', 'seven'],
  'dina': ['dune'],
  'parazit': ['parasite'],
  'pakleni sund': ['pulp fiction'],
  'taksista': ['taxi driver'],
  'zlocin i kazna': ['crime and punishment'],
  'braca karamazovi': ['the brothers karamazov', 'brothers karamazov'],
  'rat i mir': ['war and peace'],
  'ana karenjina': ['anna karenina'],
  'carobna frula': ['the magic flute', 'magic flute'],
  'gitara': ['guitar'],
  'klavir': ['piano'],
  'violina': ['violin'],
  'truba': ['trumpet'],
  'flauta': ['flute'],

  // Science, nature & food (BS + EN)
  'kisik': ['oxygen'],
  'vodik': ['hydrogen'],
  'ugljik': ['carbon'],
  'azot': ['nitrogen'],
  'sumpor': ['sulfur', 'sulphur'],
  'fosfor': ['phosphorus'],
  'jod': ['iodine'],
  'kalij': ['potassium'],
  'natrij': ['sodium'],
  'litij': ['lithium'],
  'hlor': ['chlorine'],
  'helij': ['helium'],
  'zlato': ['gold'],
  'srebro': ['silver'],
  'zeljezo': ['iron', 'gvozdje'],
  'bakar': ['copper'],
  'pluton': ['pluto'],
  'cerera': ['ceres'],
  'jupiter': ['jupiter'],
  'venera': ['venus'],
  'merkur': ['mercury'],
  'neptun': ['neptune'],
  'uran': ['uranus'],
  'srce': ['heart'],
  'pluca': ['lungs'],
  'mozak': ['brain'],
  'jetra': ['liver'],
  'zeludac': ['stomach'],
  'lav': ['lion'],
  'tigar': ['tiger'],
  'gepard': ['cheetah'],
  'medvjed': ['bear'],
  'vuk': ['wolf'],
  'lisica': ['fox'],
  'jelen': ['deer'],
  'slon': ['elephant'],
  'zirafa': ['giraffe'],
  'delfin': ['dolphin'],
  'kit': ['whale'],
  'pingvin': ['penguin'],
  'noj': ['ostrich'],
  'krompir': ['krumpir', 'potato'],
  'paradajz': ['rajcica', 'tomato'],
  'mrkva': ['sargarepa', 'carrot'],
  'luk': ['onion'],
  'jabuka': ['apple'],
  'jagoda': ['strawberry'],
  'narandza': ['orange'],
  'limun': ['lemon'],
  'hljeb': ['kruh', 'bread'],
  'so': ['sol', 'salt'],
  'secer': ['sugar'],
  'mlijeko': ['milk'],
  'sir': ['cheese'],
  'kafa': ['kava', 'kahva', 'coffee'],
  'caj': ['tea'],
  'voda': ['water'],

  // Tech, daily & local Živinice
  'volkswagen': ['vw', 'folksvagen'],
  'mercedes': ['mercedes benz', 'meck', 'mecka'],
  'coca cola': ['kola', 'coca-cola', 'cocacola'],
  'youtube': ['yt', 'jutjub'],
  'google chrome': ['chrome', 'hrom'],
  'playstation': ['ps', 'ps5', 'ps4'],
  'counter strike': ['cs', 'csgo', 'cs2', 'kanter'],
  'counter-strike': ['cs', 'csgo', 'cs2', 'kanter'],
  'league of legends': ['lol'],
  'gta': ['gta 5', 'gta v', 'grand theft auto'],
  'fifa': ['fc 24', 'fc 25', 'ea fc'],
  'televizor': ['tv'],
  'frizider': ['hladnjak', 'fridge', 'refrigerator'],
  'telefon': ['mobitel', 'smartfon', 'mobilni', 'phone', 'smartphone'],
  'auto': ['automobil', 'kola', 'car'],
  'autobus': ['bus'],
  'bicikl': ['biciklo', 'bajk', 'bike', 'bicycle'],
  'trotinet': ['romobil', 'elektricni trotinet', 'scooter'],
  'bkc matijas markelic': ['bkc', 'matijas markelic', 'bosanski kulturni centar'],
  'bingo city centar': ['bcc', 'bingo centar', 'bingo'],
  'veliki aden': ['aden'],
  'nurkic pumpa': ['nurkic'],
  'panonska jezera': ['panonika', 'panonsko jezero'],
  'lud zbunjen normalan': ['lzn'],
  'cetkica za zube': ['cetkica', 'toothbrush'],
  'ves masina': ['masina za ves', 'washing machine'],
  'licna karta': ['licna', 'lk', 'id card'],
  'vozacka dozvola': ['vozacka', 'driver license'],
  'konvertibilna marka': ['km', 'bam', 'marka'],
  'svicarski franak': ['chf', 'franak', 'swiss franc'],
  'prvi svjetski rat': ['1 svjetski rat', 'ww1', 'world war 1'],
  'drugi svjetski rat': ['2 svjetski rat', 'ww2', 'world war 2'],
  'dejtonski sporazum': ['dayton', 'dayton agreement'],
  'versajski sporazum': ['treaty of versailles', 'versailles'],
  'binarno stablo': ['binary tree'],
  'hash mapa': ['hash map', 'hashmap', 'dictionary'],
  'stog': ['stack'],
  'red': ['queue'],
  'graf': ['graph'],
  'spuzva bob': ['sundjer bob', 'spongebob'],
  'mickey mouse': ['miki maus'],
  'tom i jerry': ['tom i dzeri'],
  'kralj lavova': ['lion king'],
};

function computeRankKm(rankIndex: number, totalAnswers: number): { km: number; isBomb: boolean } {
  if (totalAnswers <= 3) {
    const scale3 = [25, 65, 130];
    const km = scale3[rankIndex] ?? 130;
    return { km, isBomb: rankIndex === totalAnswers - 1 };
  }
  if (totalAnswers <= 5) {
    const scale5 = [20, 35, 60, 95, 135];
    const km = scale5[rankIndex] ?? 135;
    return { km, isBomb: rankIndex === totalAnswers - 1 };
  }
  if (totalAnswers === 6) {
    const scale6 = [20, 30, 45, 70, 100, 140];
    const km = scale6[rankIndex] ?? 140;
    return { km, isBomb: rankIndex === totalAnswers - 1 };
  }
  if (totalAnswers === 7) {
    const scale7 = [20, 30, 45, 65, 85, 115, 145];
    const km = scale7[rankIndex] ?? 145;
    return { km, isBomb: rankIndex === totalAnswers - 1 };
  }
  const scale8 = [20, 30, 45, 60, 80, 100, 125, 150];
  const km = scale8[rankIndex] ?? 150;
  return { km, isBomb: rankIndex >= totalAnswers - 1 };
}

function buildVariants(entry: string | RawAnswerEntry): { label: string; variants: string[] } {
  const label = typeof entry === 'string' ? entry : entry.label;
  const customAliases = typeof entry === 'string' ? [] : entry.aliases ?? [];
  const normLabel = normalizeText(label);
  const variants = new Set<string>([normLabel]);

  if (normLabel.includes('dj')) {
    variants.add(normLabel.replace(/dj/g, 'd'));
  }

  for (const alias of customAliases) {
    const na = normalizeText(alias);
    if (na) variants.add(na);
  }

  const globals = GLOBAL_SYNONYMS[normLabel];
  if (globals) {
    for (const g of globals) {
      variants.add(normalizeText(g));
    }
  }

  const parts = normLabel.split(' ');
  if (parts.length === 2 && parts[1].length >= 5) {
    variants.add(parts[1]);
  }

  return { label, variants: Array.from(variants) };
}

export const QUESTIONS_BANK: ProcessedQuestion[] = RAW_QUESTIONS.map((q) => {
  const total = q.answers.length;
  const answers: ProcessedAnswer[] = q.answers.map((raw, idx) => {
    const { label, variants } = buildVariants(raw);
    const { km, isBomb } = computeRankKm(idx, total);
    return {
      rank: idx + 1,
      label,
      km,
      isBomb,
      normalizedVariants: variants,
    };
  });
  return {
    id: q.id,
    category: q.category,
    prompt: q.prompt,
    difficulty: q.difficulty ?? 'classic',
    answers,
    maxBaseKm: answers[answers.length - 1]?.km ?? 140,
  };
});

export const HARD_QUESTIONS_COUNT = QUESTIONS_BANK.filter((q) => q.difficulty === 'hard').length;

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function matchAnswer(question: ProcessedQuestion, rawInput: string): ProcessedAnswer | null {
  const input = normalizeText(rawInput);
  if (!input || input.length < 1) return null;

  for (const ans of question.answers) {
    if (ans.normalizedVariants.includes(input)) {
      return ans;
    }
  }

  if (input.length >= 4) {
    let bestMatch: ProcessedAnswer | null = null;
    let bestDist = Infinity;
    for (const ans of question.answers) {
      for (const variant of ans.normalizedVariants) {
        if (variant.length < 4) continue;
        const maxAllowed = variant.length >= 8 ? 2 : 1;
        const dist = levenshtein(input, variant);
        if (dist <= maxAllowed && dist < bestDist) {
          bestDist = dist;
          bestMatch = ans;
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  return null;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickFreshQuestions(
  count: number,
  usedIds: Set<number>,
  difficulty: DifficultyMode = 'mix'
): ProcessedQuestion[] {
  let hardPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'hard' && !usedIds.has(q.id));
  let classicPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'classic' && !usedIds.has(q.id));

  if (difficulty === 'hard') {
    if (hardPool.length < count) {
      for (const q of QUESTIONS_BANK) {
        if (q.difficulty === 'hard') usedIds.delete(q.id);
      }
      hardPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'hard');
    }
    const selected = shuffle(hardPool).slice(0, count);
    selected.forEach((q) => usedIds.add(q.id));
    return selected;
  }

  if (difficulty === 'classic') {
    if (classicPool.length < count) {
      for (const q of QUESTIONS_BANK) {
        if (q.difficulty === 'classic') usedIds.delete(q.id);
      }
      classicPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'classic');
    }
    const selected = shuffle(classicPool).slice(0, count);
    selected.forEach((q) => usedIds.add(q.id));
    return selected;
  }

  // 'mix': balanced exciting game with half harder questions and half classic questions!
  const targetHard = Math.ceil(count / 2);
  const targetClassic = count - targetHard;

  if (hardPool.length < targetHard) {
    for (const q of QUESTIONS_BANK) {
      if (q.difficulty === 'hard') usedIds.delete(q.id);
    }
    hardPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'hard');
  }
  if (classicPool.length < targetClassic) {
    for (const q of QUESTIONS_BANK) {
      if (q.difficulty === 'classic') usedIds.delete(q.id);
    }
    classicPool = QUESTIONS_BANK.filter((q) => q.difficulty === 'classic');
  }

  const chosenHard = shuffle(hardPool).slice(0, targetHard);
  const chosenClassic = shuffle(classicPool).slice(0, targetClassic);
  // Alternate classic & hard gently and shuffle order slightly
  const selected: ProcessedQuestion[] = [];
  for (let i = 0; i < Math.max(chosenHard.length, chosenClassic.length); i++) {
    if (chosenClassic[i]) selected.push(chosenClassic[i]);
    if (chosenHard[i]) selected.push(chosenHard[i]);
  }
  selected.forEach((q) => usedIds.add(q.id));
  return selected.slice(0, count);
}
