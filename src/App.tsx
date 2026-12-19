import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Layers,
  MessageSquare,
  Network,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { AskPaperChat } from './components/AskPaperChat';
import { CitationGraph } from './components/CitationGraph';
import { CompareMatrix } from './components/CompareMatrix';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { SAMPLE_PAPERS } from './data/samplePapers';
import { buildBibTeX, buildMarkdownReport, downloadTextFile } from './services/exportUtils';
import { analyzePaperLocally, analyzePaperWithLLM } from './services/intelligenceEngine';
import { openAlexResultToPaper, type OpenAlexSearchResult } from './services/paperSearch';
import { parsePdfFile } from './services/pdfParser';
import type { ChatMessage, LLMConfig, Paper } from './types/paper';

type WorkspaceTab = 'brief' | 'reader' | 'chat' | 'graph' | 'compare';

const DEFAULT_LLM_CONFIG: LLMConfig = {
  provider: 'local-nlp',
  apiKey: '',
  model: 'gemini-2.5-flash',
};

export function App() {
  const [papers, setPapers] = useState<Paper[]>(() => {
    try {
      const saved = localStorage.getItem('papermind_papers_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as Paper[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return SAMPLE_PAPERS;
  });

  const [activePaperId, setActivePaperId] = useState<string>(papers[0]?.id ?? SAMPLE_PAPERS[0].id);
  const [compareIds, setCompareIds] = useState<string[]>([
    SAMPLE_PAPERS[0].id,
    SAMPLE_PAPERS[2].id,
  ]);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('brief');
  const [llmConfig, setLlmConfig] = useState<LLMConfig>(() => {
    try {
      const saved = localStorage.getItem('papermind_llm_config');
      if (saved) return JSON.parse(saved) as LLMConfig;
    } catch {
      // ignore
    }
    return DEFAULT_LLM_CONFIG;
  });

  const [chatByPaper, setChatByPaper] = useState<Record<string, ChatMessage[]>>({});
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [readerQuery, setReaderQuery] = useState('');
  const [copiedBib, setCopiedBib] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('papermind_papers_v1', JSON.stringify(papers.slice(0, 20)));
    } catch {
      // ignore quota errors for large PDFs
    }
  }, [papers]);

  useEffect(() => {
    try {
      localStorage.setItem('papermind_llm_config', JSON.stringify(llmConfig));
    } catch {
      // ignore
    }
  }, [llmConfig]);

  const activePaper = useMemo(
    () => papers.find((p) => p.id === activePaperId) ?? papers[0],
    [papers, activePaperId]
  );

  const intelligence = useMemo(
    () => activePaper.intelligence ?? analyzePaperLocally(activePaper),
    [activePaper]
  );

  const comparePapers = useMemo(
    () => papers.filter((p) => compareIds.includes(p.id)),
    [papers, compareIds]
  );

  const handleUploadPdf = async (file: File) => {
    setIsUploading(true);
    setStatusBanner(`Extracting text and sections from "${file.name}"…`);
    try {
      const parsed = await parsePdfFile(file);
      const intel = await analyzePaperWithLLM(parsed, llmConfig);
      const enriched: Paper = { ...parsed, intelligence: intel };
      setPapers((prev) => [enriched, ...prev]);
      setActivePaperId(enriched.id);
      setActiveTab('brief');
      setStatusBanner(`Analyzed "${enriched.title}" (${enriched.pageCount} pages).`);
    } catch (err) {
      setStatusBanner(
        `Failed to parse PDF: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleImportOpenAlex = async (result: OpenAlexSearchResult) => {
    const imported = openAlexResultToPaper(result);
    setIsAnalyzing(true);
    try {
      const intel = await analyzePaperWithLLM(imported, llmConfig);
      const enriched: Paper = { ...imported, intelligence: intel };
      setPapers((prev) => [enriched, ...prev]);
      setActivePaperId(enriched.id);
      setActiveTab('brief');
      setStatusBanner(`Imported "${enriched.title}" from OpenAlex.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReanalyze = async () => {
    setIsAnalyzing(true);
    try {
      const intel = await analyzePaperWithLLM(activePaper, llmConfig);
      setPapers((prev) =>
        prev.map((p) => (p.id === activePaper.id ? { ...p, intelligence: intel } : p))
      );
      setStatusBanner(
        `Intelligence refreshed using ${
          intel.generatedBy === 'local-nlp' ? 'Local NLP' : intel.generatedBy.toUpperCase()
        }.`
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-3), id]
    );
  };

  const handleDeletePaper = (id: string) => {
    setPapers((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activePaperId === id && next[0]) {
        setActivePaperId(next[0].id);
      }
      return next;
    });
    setCompareIds((prev) => prev.filter((x) => x !== id));
  };

  const handleCopyBibTeX = async () => {
    await navigator.clipboard.writeText(buildBibTeX(activePaper));
    setCopiedBib(true);
    setTimeout(() => setCopiedBib(false), 1800);
  };

  const filteredSections = useMemo(() => {
    if (!readerQuery.trim()) return activePaper.sections;
    const q = readerQuery.toLowerCase();
    return activePaper.sections.filter(
      (s) => s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
    );
  }, [activePaper.sections, readerQuery]);

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode; badge?: string }> = [
    { id: 'brief', label: 'Intelligence Brief', icon: <Sparkles className="w-3.5 h-3.5" /> },
    {
      id: 'reader',
      label: 'Paper Reader',
      icon: <BookOpen className="w-3.5 h-3.5" />,
      badge: `${activePaper.sections.length}`,
    },
    {
      id: 'chat',
      label: 'Ask Paper',
      icon: <MessageSquare className="w-3.5 h-3.5" />,
      badge: chatByPaper[activePaper.id]?.length ? `${chatByPaper[activePaper.id].length}` : undefined,
    },
    { id: 'graph', label: 'Citation Graph', icon: <Network className="w-3.5 h-3.5" /> },
    {
      id: 'compare',
      label: 'Compare Matrix',
      icon: <Layers className="w-3.5 h-3.5" />,
      badge: `${comparePapers.length}`,
    },
  ];

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#070913] text-slate-100">
      <Sidebar
        papers={papers}
        activePaperId={activePaper.id}
        compareIds={compareIds}
        llmConfig={llmConfig}
        isUploading={isUploading}
        onSelectPaper={(id) => setActivePaperId(id)}
        onToggleCompare={handleToggleCompare}
        onUploadPdf={handleUploadPdf}
        onDeletePaper={handleDeletePaper}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Paper Header */}
        <header className="px-6 py-4 border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-medium">
                  {activePaper.venue} · {activePaper.year}
                </span>
                {activePaper.citationCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-medium">
                    {activePaper.citationCount.toLocaleString()} citations
                  </span>
                )}
                {activePaper.arxivId && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono-code">
                    arXiv:{activePaper.arxivId}
                  </span>
                )}
              </div>

              <h2 className="text-xl font-semibold text-slate-50 leading-snug font-serif-paper">
                {activePaper.title}
              </h2>

              <p className="text-xs text-slate-400">
                {activePaper.authors.join(', ')}
              </p>
            </div>

            {/* Header Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleReanalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-xs text-slate-200 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-indigo-400' : ''}`} />
                {isAnalyzing ? 'Analyzing…' : 'Re-analyze'}
              </button>

              <button
                onClick={handleCopyBibTeX}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-xs text-slate-200 transition-colors cursor-pointer"
              >
                {copiedBib ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBib ? 'Copied BibTeX' : 'BibTeX'}
              </button>

              <button
                onClick={() =>
                  downloadTextFile(
                    `${activePaper.title.slice(0, 40).replace(/[^a-z0-9]+/gi, '_')}_report.md`,
                    buildMarkdownReport({ ...activePaper, intelligence }),
                    'text/markdown'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Report
              </button>

              {(activePaper.pdfUrl || activePaper.url) && (
                <a
                  href={activePaper.pdfUrl ?? activePaper.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-cyan-300"
                >
                  Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                    {tab.badge && (
                      <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-slate-300">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {statusBanner && (
              <div className="text-[11px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg">
                {statusBanner}
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'brief' && (
            <div className="max-w-5xl mx-auto space-y-6">
              {/* TL;DR + Scores Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-slate-900/90 to-slate-900/90 border border-indigo-500/30 p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                      <Sparkles className="w-3.5 h-3.5" /> Executive TL;DR
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900/80 text-slate-400 border border-slate-800">
                      {intelligence.generatedBy === 'local-nlp'
                        ? 'Local Extractive NLP'
                        : intelligence.generatedBy.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">{intelligence.tldr}</p>
                  <div className="pt-2 border-t border-slate-800/70">
                    <span className="text-[11px] font-medium text-slate-400">Core Problem: </span>
                    <span className="text-xs text-slate-300">{intelligence.problemStatement}</span>
                  </div>
                </div>

                {/* Quality & Depth Gauges */}
                <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400 font-medium">Technical Depth</span>
                      <span className="text-indigo-300 font-semibold">
                        {intelligence.technicalDepthScore}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                        style={{ width: `${intelligence.technicalDepthScore}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400 font-medium">Reproducibility Signals</span>
                      <span className="text-emerald-300 font-semibold">
                        {intelligence.reproducibilityScore}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                        style={{ width: `${intelligence.reproducibilityScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {intelligence.concepts.slice(0, 5).map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] text-slate-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contributions & Methodology */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    <Award className="w-4 h-4" /> Key Contributions
                  </div>
                  <ul className="space-y-2.5">
                    {intelligence.keyContributions.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/15 text-cyan-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                    <FlaskConical className="w-4 h-4" /> Methodology & Architecture
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {intelligence.methodologySummary}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {intelligence.architectureHighlights.map((h, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                        <span className="text-indigo-400 mt-1">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Quantitative Metrics & Datasets */}
              <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <FileText className="w-4 h-4" /> Extracted Benchmarks & Quantitative Results
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {intelligence.datasets.map((ds) => (
                      <span
                        key={ds}
                        className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300"
                      >
                        {ds}
                      </span>
                    ))}
                  </div>
                </div>

                {intelligence.metrics.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                          <th className="py-2 pr-4">Benchmark</th>
                          <th className="py-2 pr-4">Metric</th>
                          <th className="py-2 pr-4">Reported Value</th>
                          <th className="py-2">Context</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-xs">
                        {intelligence.metrics.map((m, i) => (
                          <tr key={i}>
                            <td className="py-2.5 pr-4 font-medium text-slate-200">{m.benchmark}</td>
                            <td className="py-2.5 pr-4 text-slate-400">{m.metric}</td>
                            <td className="py-2.5 pr-4 font-semibold text-emerald-300 font-mono-code">
                              {m.value}
                            </td>
                            <td className="py-2.5 text-slate-400">{m.context}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No explicit numeric benchmark scores detected in the available text. Upload the full PDF
                    for deeper table/metric extraction.
                  </p>
                )}
              </div>

              {/* Limitations & Future Work */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                    <AlertTriangle className="w-4 h-4" /> Limitations & Risks
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside leading-relaxed">
                    {intelligence.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
                    <Compass className="w-4 h-4" /> Future Research Directions
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside leading-relaxed">
                    {intelligence.futureWork.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reader' && (
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={readerQuery}
                  onChange={(e) => setReaderQuery(e.target.value)}
                  placeholder="Search inside paper sections…"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Abstract
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-serif-paper">
                  {activePaper.abstract}
                </p>
              </div>

              {filteredSections.map((sec) => (
                <section
                  key={sec.id}
                  className="rounded-2xl bg-slate-900/50 border border-slate-800/90 p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-cyan-200">{sec.title}</h3>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      Page {sec.pageStart}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {sec.content}
                  </p>
                </section>
              ))}
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="max-w-4xl mx-auto">
              <AskPaperChat
                paper={activePaper}
                llmConfig={llmConfig}
                messages={chatByPaper[activePaper.id] ?? []}
                onAppendMessages={(newMsgs) =>
                  setChatByPaper((prev) => ({
                    ...prev,
                    [activePaper.id]: [...(prev[activePaper.id] ?? []), ...newMsgs],
                  }))
                }
              />
            </div>
          )}

          {activeTab === 'graph' && (
            <div className="max-w-5xl mx-auto">
              <CitationGraph paper={{ ...activePaper, intelligence }} />
            </div>
          )}

          {activeTab === 'compare' && (
            <div className="max-w-6xl mx-auto">
              <CompareMatrix
                papers={comparePapers.map((p) => ({
                  ...p,
                  intelligence: p.intelligence ?? analyzePaperLocally(p),
                }))}
                onRemoveCompare={(id) => handleToggleCompare(id)}
              />
            </div>
          )}
        </div>
      </main>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onImportPaper={handleImportOpenAlex}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        config={llmConfig}
        onSave={setLlmConfig}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
