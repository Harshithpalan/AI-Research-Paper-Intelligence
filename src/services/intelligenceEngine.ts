import type {
  GroundedExcerpt,
  LLMConfig,
  Paper,
  PaperIntelligence,
  QuantitativeMetric,
} from '../types/paper';

const KNOWN_DATASETS = [
  'ImageNet',
  'COCO',
  'MMLU',
  'GSM8K',
  'MATH-500',
  'AIME',
  'GPQA',
  'SWE-bench',
  'HumanEval',
  'MBPP',
  'SQuAD',
  'GLUE',
  'SuperGLUE',
  'WMT',
  'CIFAR-10',
  'CIFAR-100',
  'MNIST',
  'Natural Questions',
  'TriviaQA',
  'FEVER',
  'MS-MARCO',
  'Codeforces',
  'PubMedQA',
  'WikiText',
  'CommonCrawl',
];

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 480);
}

function extractMetricsFromText(text: string): QuantitativeMetric[] {
  const results: QuantitativeMetric[] = [];
  const seen = new Set<string>();
  const sentences = splitSentences(text);

  const metricRegex =
    /\b(\d{1,3}(?:\.\d{1,2})?%|\d{1,3}\.\d{1,2}\s*(?:BLEU|F1|EM|ROUGE(?:-\w+)?|AUC|mAP|Elo|Pass@\d+|accuracy|perplexity))\b/gi;

  for (const sentence of sentences) {
    const matches = sentence.match(metricRegex);
    if (!matches) continue;
    for (const m of matches.slice(0, 2)) {
      const key = m.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const benchmarkMatch = KNOWN_DATASETS.find((d) =>
        sentence.toLowerCase().includes(d.toLowerCase())
      );

      results.push({
        benchmark: benchmarkMatch ?? 'Reported Evaluation',
        metric: /bleu/i.test(m)
          ? 'BLEU'
          : /f1/i.test(m)
          ? 'F1'
          : /pass@/i.test(m)
          ? 'Pass@1'
          : /elo/i.test(m)
          ? 'Elo'
          : /%/i.test(m)
          ? 'Score / Acc'
          : 'Metric',
        value: m.trim(),
        context: sentence.slice(0, 140) + (sentence.length > 140 ? '…' : ''),
      });
      if (results.length >= 6) return results;
    }
  }
  return results;
}

function extractConcepts(paper: Paper): string[] {
  if (paper.concepts.length >= 4) return paper.concepts.slice(0, 8);
  const text = `${paper.title} ${paper.abstract} ${paper.fullText.slice(0, 4000)}`;
  const candidates = new Map<string, number>();
  const patterns = text.match(/\b[A-Z][a-zA-Z0-9-]{2,}(?:\s+[A-Z][a-zA-Z0-9-]{2,}){0,2}\b/g) ?? [];
  const stop = new Set([
    'The',
    'This',
    'These',
    'Abstract',
    'Introduction',
    'Table',
    'Figure',
    'Section',
    'Results',
    'Conclusion',
    'However',
    'Moreover',
    'Furthermore',
    'University',
    'Institute',
  ]);

  for (const p of patterns) {
    const first = p.split(' ')[0];
    if (stop.has(first) || p.length < 4) continue;
    candidates.set(p, (candidates.get(p) ?? 0) + 1);
  }

  return Array.from(candidates.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([k]) => k);
}

export function analyzePaperLocally(paper: Paper): PaperIntelligence {
  if (paper.intelligence && paper.source === 'sample') {
    return paper.intelligence;
  }

  const combined = `${paper.abstract}\n\n${paper.sections.map((s) => s.content).join('\n\n')}`;
  const sentences = splitSentences(combined);

  const pickByPatterns = (patterns: RegExp[], limit: number, fallback: string[]): string[] => {
    const scored = sentences
      .map((s) => ({
        s,
        score: patterns.reduce((acc, rx) => acc + (rx.test(s) ? 1 : 0), 0),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.s);
    return scored.length > 0 ? scored : fallback;
  };

  const tldr =
    splitSentences(paper.abstract).slice(0, 2).join(' ') ||
    sentences.slice(0, 2).join(' ') ||
    'Structured summary extracted from the uploaded research document.';

  const problemStatement =
    pickByPatterns(
      [/\b(challenge|problem|bottleneck|limited|struggle|lack|however|cannot|expensive)\b/i],
      1,
      [sentences[0] ?? paper.abstract.slice(0, 220)]
    )[0] ?? '';

  const keyContributions = pickByPatterns(
    [/\b(propose|introduce|present|demonstrate|novel|first|outperform|achieve|show that)\b/i],
    4,
    sentences.slice(0, 3)
  );

  const methodSentences = pickByPatterns(
    [/\b(architecture|framework|model|train|objective|loss|algorithm|layer|encoder|decoder|pipeline|optimization)\b/i],
    3,
    sentences.slice(1, 4)
  );

  const limitations = pickByPatterns(
    [/\b(limitation|drawback|future|remain|sensitive|overhead|cost|constraint|fail|vulnerab)\b/i],
    3,
    ['Evaluation scope and compute/data assumptions should be verified against target deployment constraints.']
  );

  const futureWork = pickByPatterns(
    [/\b(future work|extend|promising|next step|investigate|open problem)\b/i],
    2,
    ['Extending the proposed approach to broader benchmarks, modalities, and efficiency regimes.']
  );

  const datasets = KNOWN_DATASETS.filter((d) =>
    combined.toLowerCase().includes(d.toLowerCase())
  );

  const metrics = extractMetricsFromText(combined);
  const concepts = extractConcepts(paper);

  const hasEquationsOrParams = /\b(equation|theorem|loss|gradient|parameter|hyperparameter|epoch|learning rate)\b/i.test(
    combined
  );
  const hasCodeOrDatasets = datasets.length > 0 || /\b(github|code|open-source|reproduc|publicly available)\b/i.test(combined);

  return {
    tldr,
    problemStatement,
    keyContributions,
    methodologySummary: methodSentences.join(' '),
    architectureHighlights: methodSentences.slice(0, 3),
    datasets: datasets.length > 0 ? datasets : ['Extracted from paper text'],
    metrics,
    limitations,
    futureWork,
    concepts,
    technicalDepthScore: Math.min(96, 68 + (hasEquationsOrParams ? 15 : 4) + Math.min(12, paper.sections.length * 2)),
    reproducibilityScore: Math.min(95, 62 + (hasCodeOrDatasets ? 18 : 5) + Math.min(12, metrics.length * 3)),
    generatedBy: 'local-nlp',
  };
}

export async function analyzePaperWithLLM(
  paper: Paper,
  config: LLMConfig
): Promise<PaperIntelligence> {
  if (config.provider === 'local-nlp' || !config.apiKey.trim()) {
    return analyzePaperLocally(paper);
  }

  const contextText = [
    `Title: ${paper.title}`,
    `Authors: ${paper.authors.join(', ')} (${paper.year})`,
    `Abstract: ${paper.abstract}`,
    ...paper.sections.slice(0, 6).map((s) => `[${s.title} | Page ${s.pageStart}]\n${s.content.slice(0, 1400)}`),
  ].join('\n\n');

  const prompt = `Analyze this research paper and return ONLY valid JSON matching this schema:
{
  "tldr": "2-sentence executive summary",
  "problemStatement": "1-2 sentence core problem",
  "keyContributions": ["3 to 4 crisp bullet points"],
  "methodologySummary": "concise technical method summary",
  "architectureHighlights": ["2 to 4 key technical mechanisms"],
  "datasets": ["dataset or benchmark names"],
  "metrics": [{"benchmark": "name", "metric": "metric name", "value": "value", "context": "brief context"}],
  "limitations": ["2 to 3 limitations"],
  "futureWork": ["1 to 2 future directions"],
  "concepts": ["4 to 6 key concepts"],
  "technicalDepthScore": 85,
  "reproducibilityScore": 80
}

Paper content:
${contextText.slice(0, 14000)}`;

  try {
    let rawJsonText = '';
    if (config.provider === 'gemini') {
      const model = config.model || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(config.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (!res.ok) throw new Error(`Gemini API error (${res.status})`);
      const data = await res.json();
      rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    } else if (config.provider === 'openai') {
      const model = config.model || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'You are an expert AI research scientist. Output valid JSON only.' },
            { role: 'user', content: prompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI API error (${res.status})`);
      const data = await res.json();
      rawJsonText = data?.choices?.[0]?.message?.content ?? '';
    }

    const parsed = JSON.parse(rawJsonText);
    return {
      ...analyzePaperLocally(paper),
      ...parsed,
      generatedBy: config.provider,
    };
  } catch {
    return analyzePaperLocally(paper);
  }
}

export function retrieveGroundedExcerpts(paper: Paper, question: string, topK = 3): GroundedExcerpt[] {
  const stopWords = new Set([
    'what', 'which', 'where', 'when', 'how', 'why', 'who', 'is', 'are', 'was', 'were',
    'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'with', 'this', 'paper', 'does', 'do',
  ]);

  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !stopWords.has(t));

  const chunks: Array<{ sectionTitle: string; page: number; text: string }> = [
    { sectionTitle: 'Abstract', page: 1, text: paper.abstract },
  ];

  for (const sec of paper.sections) {
    const sentences = splitSentences(sec.content);
    if (sentences.length === 0 && sec.content.trim()) {
      chunks.push({ sectionTitle: sec.title, page: sec.pageStart, text: sec.content });
    } else {
      for (let i = 0; i < sentences.length; i += 2) {
        chunks.push({
          sectionTitle: sec.title,
          page: sec.pageStart,
          text: sentences.slice(i, i + 2).join(' '),
        });
      }
    }
  }

  const scored = chunks.map((chunk) => {
    const lower = chunk.text.toLowerCase();
    let hits = 0;
    for (const tok of tokens) {
      if (lower.includes(tok)) hits += 1;
    }
    const bonus = tokens.some((t) => chunk.sectionTitle.toLowerCase().includes(t)) ? 0.5 : 0;
    const relevance = tokens.length > 0 ? Math.min(0.99, (hits + bonus) / Math.max(1, tokens.length)) : 0.5;
    return {
      sectionTitle: chunk.sectionTitle,
      page: chunk.page,
      snippet: chunk.text,
      relevance,
    };
  });

  return scored
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, topK);
}

export async function answerPaperQuestion(
  paper: Paper,
  question: string,
  config: LLMConfig
): Promise<{ answer: string; excerpts: GroundedExcerpt[]; provider: LLMConfig['provider'] }> {
  const excerpts = retrieveGroundedExcerpts(paper, question, 3);

  if (config.provider !== 'local-nlp' && config.apiKey.trim()) {
    const evidenceBlock = excerpts
      .map((e, i) => `[${i + 1}] (${e.sectionTitle}, p.${e.page}): ${e.snippet}`)
      .join('\n\n');

    const prompt = `Answer the user's question about "${paper.title}" using ONLY the grounded paper excerpts below. Cite sources inline as [1], [2], etc.\n\nExcerpts:\n${evidenceBlock}\n\nQuestion: ${question}`;

    try {
      if (config.provider === 'gemini') {
        const model = config.model || 'gemini-2.5-flash';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
          )}:generateContent?key=${encodeURIComponent(config.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { answer: text, excerpts, provider: 'gemini' };
        }
      } else if (config.provider === 'openai') {
        const model = config.model || 'gpt-4o-mini';
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: 'Answer concisely using only the provided paper excerpts with inline [n] citations.' },
              { role: 'user', content: prompt },
            ],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content;
          if (text) return { answer: text, excerpts, provider: 'openai' };
        }
      }
    } catch {
      // Fall back to local grounded synthesis below
    }
  }

  const top = excerpts[0];
  const secondary = excerpts[1];
  const answer = top
    ? `Based on **${top.sectionTitle} (p.${top.page})**: ${top.snippet}${
        secondary && secondary.relevance > 0.15
          ? `\n\nAdditionally, **${secondary.sectionTitle} (p.${secondary.page})** notes: ${secondary.snippet}`
          : ''
      }`
    : 'I could not locate a specific passage matching that query in the current paper text.';

  return { answer, excerpts, provider: 'local-nlp' };
}
