import { GoogleGenAI } from '@google/genai';
import { normalizeText } from './questionsBank.ts';

export interface EvaluatedAnswer {
  accepted: boolean;
  label: string;
  rank: number; // 1 (most famous) .. 8 (rare / BOMBA)
  km: number;
  isBomb: boolean;
  reason: string;
  source: 'wikipedia' | 'ai' | 'invalid';
  wikipediaUrl?: string;
}

interface WikiHit {
  title: string;
  snippet: string;
  url: string;
  lang: 'bs' | 'en';
}

const RANK_TO_KM: Record<number, number> = {
  1: 20,
  2: 30,
  3: 45,
  4: 60,
  5: 80,
  6: 100,
  7: 125,
  8: 150,
};

let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

async function fetchWithTimeout(url: string, timeoutMs = 2800): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'DokleZiviniceQuiz/1.0 (https://dokle.zivinice.app)',
        Accept: 'application/json',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&').trim();
}

async function searchWikipediaLang(query: string, lang: 'bs' | 'en'): Promise<WikiHit | null> {
  try {
    const encoded = encodeURIComponent(query);
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&srlimit=3&utf8=&format=json`;
    const res = await fetchWithTimeout(url, 2600);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { search?: { title: string; snippet: string }[] };
    };
    const results = data.query?.search ?? [];
    if (results.length === 0) return null;

    const qNorm = normalizeText(query);
    const best =
      results.find((r) => {
        const tNorm = normalizeText(r.title);
        return tNorm === qNorm || tNorm.includes(qNorm) || qNorm.includes(tNorm);
      }) ?? results[0];

    // Verify we can fetch a short summary or keep search snippet
    const pageUrl = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(best.title.replace(/ /g, '_'))}`;
    let snippet = stripHtml(best.snippet || '');

    // Try REST summary for cleaner context
    try {
      const sumUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(best.title)}`;
      const sumRes = await fetchWithTimeout(sumUrl, 1800);
      if (sumRes.ok) {
        const sumData = (await sumRes.json()) as { extract?: string; content_urls?: { desktop?: { page?: string } } };
        if (sumData.extract) {
          snippet = sumData.extract.slice(0, 320);
        }
        return {
          title: best.title,
          snippet,
          url: sumData.content_urls?.desktop?.page || pageUrl,
          lang,
        };
      }
    } catch {
      // Keep search snippet
    }

    return { title: best.title, snippet, url: pageUrl, lang };
  } catch {
    return null;
  }
}

async function lookupWikipedia(query: string): Promise<WikiHit | null> {
  const [bs, en] = await Promise.all([
    searchWikipediaLang(query, 'bs'),
    searchWikipediaLang(query, 'en'),
  ]);
  const qNorm = normalizeText(query);

  // Prefer exact title match across bs/en
  if (bs && normalizeText(bs.title) === qNorm) return bs;
  if (en && normalizeText(en.title) === qNorm) return en;
  return bs || en || null;
}

const evalCache = new Map<string, EvaluatedAnswer>();

function clampRank(raw: number): number {
  if (!Number.isFinite(raw)) return 5;
  return Math.max(1, Math.min(8, Math.round(raw)));
}

export async function evaluateOpenAnswer(params: {
  questionId: number;
  prompt: string;
  category: string;
  knownAnswers: string[];
  userAnswer: string;
}): Promise<EvaluatedAnswer> {
  const clean = params.userAnswer.trim();
  const norm = normalizeText(clean);
  if (norm.length < 2) {
    return {
      accepted: false,
      label: clean,
      rank: 1,
      km: 0,
      isBomb: false,
      reason: 'Odgovor je prekratak.',
      source: 'invalid',
    };
  }

  const cacheKey = `${params.questionId}::${norm}`;
  const cached = evalCache.get(cacheKey);
  if (cached) return cached;

  // Query live Wikipedia in parallel with preparing Gemini judgment
  const wikiHit = await lookupWikipedia(clean);
  const ai = getAiClient();

  if (ai) {
    try {
      const wikiContext = wikiHit
        ? `Wikipedia match (${wikiHit.lang.toUpperCase()}): "${wikiHit.title}" — ${wikiHit.snippet}`
        : 'No direct Wikipedia title hit found.';

      const systemInstruction = [
        'You are the strict, fair quiz judge for a Bosnian trivia racing game called "Dokle Živinice" (similar to dokle.eu / Pointless / Family Feud reversed).',
        'Players can answer in EITHER Bosnian/Croatian/Serbian OR English — both languages MUST be accepted equally if factually correct.',
        'Ignore minor spelling typos, missing diacritics (č/ć/đ/š/ž), and capitalization.',
        'Use your real-world knowledge AND the provided Wikipedia context to verify if the player answer genuinely satisfies the question prompt.',
        'REJECT answers that are:',
        '- factually wrong, invented, nonsense, or random unrelated words',
        '- overly vague placeholders (like "nešto", "grad", "stvar", "thing")',
        '- duplicates of what the question explicitly forbids (e.g. if question says "osim Zemlje", reject Earth/Zemlja)',
        '- clearly not matching constraints (letter, color, region, country, era, category, etc.).',
        'When ACCEPTED, assign rarityRank from 1 to 8:',
        '- 1-2: super famous / first thing almost everyone says (lowest points)',
        '- 3-4: well-known answer',
        '- 5-6: solid less-common answer',
        '- 7-8: obscure, clever, genuinely rare valid answer (8 = BOMBA, highest reward!)',
        'If the player named a real valid answer NOT in the example common list, lean toward rank 5-8 based on how obscure it actually is.',
        'Return a clean canonicalLabel in Bosnian (or original proper noun), and a short 1-sentence reason in Bosnian.',
      ].join('\n');

      const userPrompt = [
        `Question (${params.category}): ${params.prompt}`,
        `Common reference answers: ${params.knownAnswers.join(', ')}`,
        `Player submitted answer: "${clean}"`,
        wikiContext,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              accepted: {
                type: 'boolean',
                description: 'True only if the answer is factually valid and satisfies every constraint of the question.',
              },
              canonicalLabel: {
                type: 'string',
                description: 'Clean display name of the answer (prefer Bosnian or standard proper noun).',
              },
              rarityRank: {
                type: 'integer',
                description: '1 (most obvious/common) to 8 (very rare/obscure BOMBA).',
              },
              reasonBs: {
                type: 'string',
                description: 'Short 1-sentence explanation in Bosnian why it was accepted or rejected.',
              },
              isBomb: {
                type: 'boolean',
                description: 'True if rarityRank is 7 or 8 and genuinely surprising/rare.',
              },
            },
            required: ['accepted', 'canonicalLabel', 'rarityRank', 'reasonBs', 'isBomb'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (rawJson) {
        const parsed = JSON.parse(rawJson) as {
          accepted: boolean;
          canonicalLabel: string;
          rarityRank: number;
          reasonBs: string;
          isBomb: boolean;
        };

        const rank = clampRank(parsed.rarityRank);
        const isBomb = Boolean(parsed.accepted && (parsed.isBomb || rank >= 7));
        const km = parsed.accepted ? (RANK_TO_KM[rank] ?? 80) : 0;
        const result: EvaluatedAnswer = {
          accepted: Boolean(parsed.accepted),
          label: (parsed.canonicalLabel || clean).trim().slice(0, 60),
          rank,
          km,
          isBomb,
          reason: (parsed.reasonBs || '').trim().slice(0, 180),
          source: wikiHit ? 'wikipedia' : 'ai',
          wikipediaUrl: wikiHit?.url,
        };

        if (evalCache.size > 4000) {
          evalCache.clear();
        }
        evalCache.set(cacheKey, result);
        return result;
      }
    } catch (err) {
      console.error('Gemini answer evaluation error:', err);
    }
  }

  // Fallback when AI key is unavailable or timed out: strict Wikipedia check error transparency
  if (!ai) {
    return {
      accepted: false,
      label: clean,
      rank: 1,
      km: 0,
      isBomb: false,
      reason: wikiHit
        ? `Pronađeno na Wikipediji (${wikiHit.title}), ali automatska provjera tačnosti trenutno nije aktivna.`
        : 'Odgovor nije pronađen na listi niti na Wikipediji.',
      source: 'invalid',
      wikipediaUrl: wikiHit?.url,
    };
  }

  return {
    accepted: false,
    label: clean,
    rank: 1,
    km: 0,
    isBomb: false,
    reason: 'Provjera odgovora nije uspjela — pokušaj ponovo ili unesi drugi odgovor.',
    source: 'invalid',
  };
}
