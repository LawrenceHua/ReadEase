import { AnalysisResult, INITIAL_MODE_NOTE, SentenceData } from "../types";

const STOP = new Set(
  "about above after again against all also and any are because been before being below between both but can could did does down during each few for from had has have here him his how into its just may might more most much must not now off once only other our out over own same she should some such than that the their them then there these they this those through too under until very was were what when where which while who why will with would yet you your".split(" ")
);
const CUES = new Set(
  "critical essential future govern governance however impact important key major main must primary reliability significant therefore transforming ultimately".split(" ")
);

export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const Seg = (Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      opts?: { granularity: string }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  }).Segmenter;
  if (typeof Seg === "function") {
    return Array.from(
      new Seg(undefined, { granularity: "sentence" }).segment(clean),
      (part) => part.segment.trim()
    ).filter(Boolean);
  }
  return (clean.match(/(?:[^.!?]|[.!?](?=\S))+(?:[.!?]+(?=\s|$)|$)|[.!?]+/g) || [clean])
    .map((s) => s.trim())
    .filter(Boolean);
}

const tokens = (s: string): string[] => {
  const matched: string[] = s.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || [];
  return matched.filter((w) => w.length >= 3 && !STOP.has(w));
};

export function analyzeContentLocal(text: string): AnalysisResult {
  const list = splitSentences(text);
  if (!list.length) return { sentences: [], summary: "", mode: "local", modeNote: INITIAL_MODE_NOTE };
  const tf = new Map<string, number>();
  for (const s of list) for (const w of tokens(s)) tf.set(w, (tf.get(w) || 0) + 1);
  const maxTf = Math.max(1, ...tf.values());
  const raw = list.map((s, idx) => {
    const wc = (s.match(/[A-Za-z0-9'-]+/g) || []).length;
    const cw = tokens(s);
    let kw = 0;
    for (const w of new Set(cw)) kw += (tf.get(w) || 1) / maxTf;
    const kwScore = cw.length ? kw / Math.sqrt(cw.length) : 0;
    const r = list.length > 1 ? idx / (list.length - 1) : 0;
    const pos = idx === 0 ? 1 : idx === list.length - 1 ? 0.92 : r <= 0.25 || r >= 0.8 ? 0.76 : 0.45;
    const len = wc < 5 ? 0.35 : wc <= 28 ? 1 : wc <= 42 ? 0.8 : 0.62;
    const cue = (/\b\d+(?:\.\d+)?%?\b/.test(s) ? 0.14 : 0) + (cw.some((w) => CUES.has(w)) ? 0.16 : 0);
    return kwScore * 0.52 + pos * 0.26 + len * 0.14 + cue;
  });
  const minR = Math.min(...raw);
  const spread = Math.max(...raw) - minR;
  const sentences: SentenceData[] = list.map((s, i) => ({
    id: `local-${i + 1}`,
    text: s,
    relevanceScore: list.length === 1 ? 100 : spread < 1e-6 ? (i === 0 || i === list.length - 1 ? 90 : 65) : Math.max(0, Math.min(100, Math.round(25 + ((raw[i] - minR) / spread) * 75))),
  }));
  const k = list.length <= 2 ? list.length : list.length <= 5 ? 2 : 3;
  const summary = sentences.map((s, i) => ({ i, r: s.relevanceScore })).sort((a, b) => (b.r !== a.r ? b.r - a.r : a.i - b.i)).slice(0, k).map((x) => x.i).sort((a, b) => a - b).map((i) => list[i]).join(" ");
  return { sentences, summary, mode: "local", modeNote: INITIAL_MODE_NOTE };
}

export const analyzeContent = async (text: string): Promise<AnalysisResult> => analyzeContentLocal(text);
