import type { Paper } from '../types/paper';

export function buildBibTeX(paper: Paper): string {
  const firstAuthorLast = (paper.authors[0] ?? 'author')
    .split(/\s+/)
    .pop()
    ?.toLowerCase()
    .replace(/[^a-z]/g, '') || 'author';
  const key = `${firstAuthorLast}${paper.year}`;

  return `@article{${key},
  title={${paper.title}},
  author={${paper.authors.join(' and ')}},
  journal={${paper.venue}},
  year={${paper.year}}${paper.doi ? `,\n  doi={${paper.doi}}` : ''}${paper.url ? `,\n  url={${paper.url}}` : ''}
}`;
}

export function buildMarkdownReport(paper: Paper): string {
  const intel = paper.intelligence;
  if (!intel) return `# ${paper.title}\n\n${paper.abstract}`;

  const metricsRows =
    intel.metrics.length > 0
      ? intel.metrics
          .map((m) => `| ${m.benchmark} | ${m.metric} | **${m.value}** | ${m.context} |`)
          .join('\n')
      : '| — | — | — | No quantitative metrics extracted |';

  return `# ${paper.title}
**Authors:** ${paper.authors.join(', ')}  
**Venue / Year:** ${paper.venue} (${paper.year})  
**Citations:** ${paper.citationCount.toLocaleString()}  
${paper.url ? `**Link:** ${paper.url}  ` : ''}

## TL;DR
${intel.tldr}

## Core Problem
${intel.problemStatement}

## Key Contributions
${intel.keyContributions.map((c) => `- ${c}`).join('\n')}

## Methodology & Architecture
${intel.methodologySummary}

${intel.architectureHighlights.map((h) => `- ${h}`).join('\n')}

## Datasets & Benchmarks
${intel.datasets.join(', ')}

## Quantitative Results
| Benchmark | Metric | Value | Context |
|---|---|---|---|
${metricsRows}

## Limitations & Future Work
${intel.limitations.map((l) => `- **Limitation:** ${l}`).join('\n')}
${intel.futureWork.map((f) => `- **Future Work:** ${f}`).join('\n')}
`;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
