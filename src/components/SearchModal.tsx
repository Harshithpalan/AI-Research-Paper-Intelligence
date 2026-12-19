import React, { useState } from 'react';
import { ExternalLink, Globe, Loader2, Plus, Search, X } from 'lucide-react';
import { searchOpenAlex, type OpenAlexSearchResult } from '../services/paperSearch';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportPaper: (result: OpenAlexSearchResult) => void;
}

const SUGGESTED_TOPICS = [
  'Mixture of Experts LLM',
  'Speculative Decoding',
  'Graph Neural Networks Drug Discovery',
  'Vision Transformer',
];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onImportPaper }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OpenAlexSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const runSearch = async (q: string) => {
    const term = q.trim();
    if (!term) return;
    setLoading(true);
    setError(null);
    try {
      const items = await searchOpenAlex(term);
      setResults(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query OpenAlex API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Search Global Research Literature</h2>
              <p className="text-xs text-slate-400">Powered by OpenAlex scholarly index (250M+ works)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-slate-800/80 space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by paper title, topic, method, or author…"
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 mr-1">Try:</span>
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic}
                onClick={() => {
                  setQuery(topic);
                  runSearch(topic);
                }}
                className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition-colors cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {error}
            </div>
          )}

          {!loading && results.length === 0 && !error && (
            <div className="text-center py-12 text-slate-500 text-sm">
              Enter a query above to discover and import papers directly into PaperMind AI.
            </div>
          )}

          {results.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-100 leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-400">
                    {item.authors.slice(0, 4).join(', ')}
                    {item.authors.length > 4 ? ' et al.' : ''} ·{' '}
                    <span className="text-slate-300">{item.venue}</span> ({item.year})
                  </p>
                </div>
                <button
                  onClick={() => {
                    onImportPaper(item);
                    onClose();
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Analyze
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {item.abstract}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-medium">
                  {item.citationCount.toLocaleString()} citations
                </span>
                {item.pdfUrl && (
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Open-Access PDF <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
                {item.concepts.slice(0, 3).map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
