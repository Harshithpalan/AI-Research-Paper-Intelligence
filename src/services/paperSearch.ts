import type { Paper } from '../types/paper';

export interface OpenAlexSearchResult {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  citationCount: number;
  doi?: string;
  url?: string;
  pdfUrl?: string;
  abstract: string;
  concepts: string[];
}

function reconstructAbstract(invertedIndex?: Record<string, number[]> | null): string {
  if (!invertedIndex) return '';
  const words: Array<{ pos: number; word: string }> = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      words.push({ pos, word });
    }
  }
  words.sort((a, b) => a.pos - b.pos);
  return words.map((w) => w.word).join(' ');
}

export async function searchOpenAlex(query: string): Promise<OpenAlexSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const endpoint = `https://api.openalex.org/works?search=${encodeURIComponent(
    trimmed
  )}&per-page=12&sort=relevance_score:desc`;

  const res = await fetch(endpoint, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`OpenAlex search failed (${res.status})`);
  }

  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];

  return results.map((work: Record<string, unknown>): OpenAlexSearchResult => {
    const authorships = Array.isArray(work.authorships) ? work.authorships : [];
    const authors = authorships
      .slice(0, 8)
      .map((a: Record<string, unknown>) => {
        const author = a.author as Record<string, unknown> | undefined;
        return typeof author?.display_name === 'string' ? author.display_name : '';
      })
      .filter(Boolean);

    const primaryLoc = work.primary_location as Record<string, unknown> | undefined;
    const source = primaryLoc?.source as Record<string, unknown> | undefined;
    const openAccess = work.open_access as Record<string, unknown> | undefined;
    const conceptsArr = Array.isArray(work.concepts) ? work.concepts : [];

    const doiRaw = typeof work.doi === 'string' ? work.doi.replace('https://doi.org/', '') : undefined;

    return {
      id: typeof work.id === 'string' ? work.id : `oa-${Math.random().toString(36).slice(2)}`,
      title: typeof work.display_name === 'string' ? work.display_name : 'Untitled Research Paper',
      authors: authors.length > 0 ? authors : ['Unknown Author'],
      year: typeof work.publication_year === 'number' ? work.publication_year : new Date().getFullYear(),
      venue: typeof source?.display_name === 'string' ? source.display_name : 'OpenAlex Indexed',
      citationCount: typeof work.cited_by_count === 'number' ? work.cited_by_count : 0,
      doi: doiRaw,
      url: typeof work.doi === 'string' ? work.doi : typeof work.id === 'string' ? work.id : undefined,
      pdfUrl:
        typeof openAccess?.oa_url === 'string'
          ? openAccess.oa_url
          : typeof primaryLoc?.pdf_url === 'string'
          ? primaryLoc.pdf_url
          : undefined,
      abstract:
        reconstructAbstract(work.abstract_inverted_index as Record<string, number[]> | null) ||
        'No abstract indexed in OpenAlex for this work. You can upload its PDF directly for full-text deep analysis.',
      concepts: conceptsArr
        .slice(0, 6)
        .map((c: Record<string, unknown>) => (typeof c.display_name === 'string' ? c.display_name : ''))
        .filter(Boolean),
    };
  });
}

export function openAlexResultToPaper(item: OpenAlexSearchResult): Paper {
  return {
    id: `oa-${item.id.split('/').pop() ?? Date.now()}`,
    title: item.title,
    authors: item.authors,
    year: item.year,
    venue: item.venue,
    doi: item.doi,
    url: item.url,
    pdfUrl: item.pdfUrl,
    citationCount: item.citationCount,
    abstract: item.abstract,
    sections: [
      {
        id: 'sec-abstract',
        title: 'Abstract & Indexed Summary',
        pageStart: 1,
        content: item.abstract,
      },
    ],
    fullText: item.abstract,
    pageCount: 1,
    source: 'openalex',
    concepts: item.concepts,
    references: [],
    addedAt: new Date().toISOString(),
  };
}
