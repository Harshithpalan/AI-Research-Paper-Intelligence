import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Paper, PaperSection } from '../types/paper';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const SECTION_HEADING_REGEX =
  /^(?:(?:\d+(?:\.\d+)*\.?|[IVX]+\.)\s+[A-Z][A-Za-z0-9\s,:-]{2,65}|(?:ABSTRACT|INTRODUCTION|BACKGROUND|RELATED WORK|METHODOLOGY|METHODS|APPROACH|ARCHITECTURE|EXPERIMENTS|EVALUATION|RESULTS|DISCUSSION|LIMITATIONS|CONCLUSION|CONCLUSIONS|REFERENCES|APPENDIX))$/;

function cleanText(text: string): string {
  return text
    .replaceAll('\0', '')
    .replace(/-\s*\n\s*/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function detectTitleAndAuthors(firstPageLines: string[], fallbackName: string): {
  title: string;
  authors: string[];
} {
  const meaningful = firstPageLines
    .map((l) => l.trim())
    .filter((l) => l.length > 3 && !/^arXiv:/i.test(l) && !/^page\s+\d+/i.test(l));

  const title = meaningful[0] && meaningful[0].length < 180 ? meaningful[0] : fallbackName.replace(/\.pdf$/i, '');

  // Heuristic for authors: second/third line if it has commas or short capitalized names and isn't Abstract
  const candidateAuthorLine = meaningful.slice(1, 4).find(
    (line) =>
      line.length < 160 &&
      !/abstract|introduction|university|institute|department|@|http/i.test(line) &&
      (/[A-Z][a-z]+\s+[A-Z][a-z]+/.test(line) || line.includes(','))
  );

  const authors = candidateAuthorLine
    ? candidateAuthorLine
        .split(/,|and\s+/i)
        .map((a) => a.replace(/[*†‡§\d]+/g, '').trim())
        .filter((a) => a.length > 2 && a.length < 50)
        .slice(0, 8)
    : ['Uploaded PDF Author'];

  return { title, authors: authors.length > 0 ? authors : ['Uploaded PDF Author'] };
}

function extractSectionsFromPages(pages: Array<{ pageNum: number; lines: string[] }>): {
  abstract: string;
  sections: PaperSection[];
  fullText: string;
} {
  const sections: PaperSection[] = [];
  let currentTitle = 'Overview & Preamble';
  let currentPage = 1;
  let buffer: string[] = [];

  const flush = () => {
    const content = cleanText(buffer.join(' '));
    if (content.length > 40) {
      sections.push({
        id: `sec-${sections.length + 1}`,
        title: currentTitle,
        pageStart: currentPage,
        content,
      });
    }
    buffer = [];
  };

  for (const { pageNum, lines } of pages) {
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (SECTION_HEADING_REGEX.test(line) && line.length <= 75) {
        flush();
        currentTitle = line;
        currentPage = pageNum;
      } else {
        buffer.push(line);
      }
    }
  }
  flush();

  // If heading detection produced <= 1 huge section, chunk by page groups for easy navigation
  if (sections.length <= 1 && pages.length > 1) {
    sections.length = 0;
    const chunkSize = Math.max(1, Math.ceil(pages.length / 5));
    for (let i = 0; i < pages.length; i += chunkSize) {
      const slice = pages.slice(i, i + chunkSize);
      const text = cleanText(slice.map((p) => p.lines.join(' ')).join(' '));
      if (text.length > 30) {
        sections.push({
          id: `sec-${sections.length + 1}`,
          title: `Pages ${slice[0].pageNum}–${slice[slice.length - 1].pageNum}`,
          pageStart: slice[0].pageNum,
          content: text,
        });
      }
    }
  }

  const fullText = pages.map((p) => cleanText(p.lines.join(' '))).join('\n\n');

  const abstractSection = sections.find((s) => /abstract/i.test(s.title));
  let abstract = abstractSection?.content ?? '';
  if (!abstract) {
    const absMatch = fullText.match(/abstract[:\s]+([\s\S]{80,1600}?)(?:\b1\.?\s+introduction\b|\bkeywords\b|\bintroduction\b)/i);
    abstract = absMatch ? cleanText(absMatch[1]) : cleanText(fullText.slice(0, 900));
  }

  return { abstract, sections, fullText };
}

export async function parsePdfFile(file: File): Promise<Paper> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageCount = pdf.numPages;

  const pages: Array<{ pageNum: number; lines: string[] }> = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Group text items into approximate lines using Y coordinates
    const linesMap = new Map<number, string[]>();
    for (const item of textContent.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 4) * 4;
      const existing = linesMap.get(y) ?? [];
      existing.push(item.str);
      linesMap.set(y, existing);
    }

    const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);
    const lines = sortedYs.map((y) => (linesMap.get(y) ?? []).join(' ').trim()).filter(Boolean);
    pages.push({ pageNum: i, lines });
  }

  const { title, authors } = detectTitleAndAuthors(pages[0]?.lines ?? [], file.name);
  const { abstract, sections, fullText } = extractSectionsFromPages(pages);

  // Extract arXiv ID or DOI if present in first 2 pages
  const headText = pages.slice(0, 2).map((p) => p.lines.join(' ')).join(' ');
  const arxivMatch = headText.match(/arXiv:(\d{4}\.\d{4,5}(?:v\d+)?)/i);
  const doiMatch = headText.match(/\b(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)\b/i);

  return {
    id: `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    authors,
    year: new Date().getFullYear(),
    venue: 'Uploaded PDF Document',
    arxivId: arxivMatch?.[1],
    doi: doiMatch?.[1],
    citationCount: 0,
    abstract,
    sections,
    fullText,
    pageCount,
    source: 'pdf',
    concepts: [],
    references: [],
    addedAt: new Date().toISOString(),
  };
}
