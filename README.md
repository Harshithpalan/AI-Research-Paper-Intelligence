# PaperMind AI — Research Paper Intelligence

An interactive AI Research Paper Intelligence web application built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **PDF Upload & Client-Side Parsing**: Drag-and-drop any research paper PDF (`pdfjs-dist`) to extract pages, section headings, metadata, and full text directly in the browser.
- **Live Literature Search**: Search 250M+ scholarly works via the OpenAlex API and import papers with abstracts, citation counts, and open-access PDF links.
- **Dual-Mode Intelligence Engine**:
  - **Local Extractive NLP** (works out of the box with zero API keys): Generates TL;DRs, core problem statements, key contributions, methodology summaries, dataset/benchmark extraction, quantitative metrics tables, limitations, and technical depth/reproducibility signals.
  - **Optional BYOK LLM Mode**: Configure your own Gemini or OpenAI API key in Settings for generative synthesis and Q&A.
- **Ask Paper (Grounded Q&A)**: Ask questions about any paper and get answers grounded in `[Section • p.X]` source excerpts.
- **Citation & Concept Graph**: Interactive SVG knowledge graph connecting the target paper, core concepts, and foundational references.
- **Compare Matrix**: Side-by-side comparison of multiple papers across problem statements, methodologies, datasets, quantitative results, and limitations.
- **Export**: One-click BibTeX copy and Markdown report download.

## Getting Started

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
```
