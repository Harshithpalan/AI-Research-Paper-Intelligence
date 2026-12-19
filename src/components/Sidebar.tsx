import React, { useRef, useState } from 'react';
import {
  BrainCircuit,
  FileUp,
  Globe,
  Layers,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { LLMConfig, Paper } from '../types/paper';

interface SidebarProps {
  papers: Paper[];
  activePaperId: string;
  compareIds: string[];
  llmConfig: LLMConfig;
  isUploading: boolean;
  onSelectPaper: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onUploadPdf: (file: File) => void;
  onDeletePaper: (id: string) => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  papers,
  activePaperId,
  compareIds,
  llmConfig,
  isUploading,
  onSelectPaper,
  onToggleCompare,
  onUploadPdf,
  onDeletePaper,
  onOpenSearch,
  onOpenSettings,
}) => {
  const [filter, setFilter] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = papers.filter(
    (p) =>
      p.title.toLowerCase().includes(filter.toLowerCase()) ||
      p.authors.some((a) => a.toLowerCase().includes(filter.toLowerCase())) ||
      p.concepts.some((c) => c.toLowerCase().includes(filter.toLowerCase()))
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      onUploadPdf(file);
    }
  };

  return (
    <aside className="w-80 shrink-0 border-r border-slate-800/80 bg-slate-950/90 flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-4 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-100">PaperMind AI</h1>
            <p className="text-[11px] text-slate-400">Research Paper Intelligence</p>
          </div>
        </div>
        <button
          onClick={onOpenSettings}
          title="AI Engine Settings"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Action Buttons + Dropzone */}
      <div className="p-3 space-y-2.5 border-b border-slate-800/80">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-medium transition-colors shadow-sm shadow-indigo-600/30 cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            {isUploading ? 'Parsing…' : 'Upload PDF'}
          </button>
          <button
            onClick={onOpenSearch}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 text-xs font-medium border border-slate-700/70 transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            Search Papers
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadPdf(file);
            e.target.value = '';
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed px-3 py-2 text-center text-[11px] transition-colors ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10 text-indigo-200'
              : 'border-slate-800 text-slate-500 hover:border-slate-700'
          }`}
        >
          Drop any research PDF here for instant extraction
        </div>

        {/* Search Library */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter library by title, author, topic…"
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/60"
          />
        </div>
      </div>

      {/* Paper List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        <div className="px-1.5 pb-1 flex items-center justify-between text-[11px] font-medium text-slate-500 uppercase tracking-wider">
          <span>Library ({filtered.length})</span>
          {compareIds.length > 0 && (
            <span className="text-cyan-400">{compareIds.length} in compare</span>
          )}
        </div>

        {filtered.map((paper) => {
          const isActive = paper.id === activePaperId;
          const isCompared = compareIds.includes(paper.id);
          return (
            <div
              key={paper.id}
              onClick={() => onSelectPaper(paper.id)}
              className={`group rounded-xl p-2.5 cursor-pointer border transition-all ${
                isActive
                  ? 'bg-indigo-500/12 border-indigo-500/40 shadow-sm'
                  : 'bg-slate-900/40 border-transparent hover:bg-slate-900/80 hover:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3
                  className={`text-xs font-semibold leading-snug line-clamp-2 ${
                    isActive ? 'text-indigo-200' : 'text-slate-200'
                  }`}
                >
                  {paper.title}
                </h3>
                {paper.source !== 'sample' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePaper(paper.id);
                    }}
                    title="Remove from library"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              <p className="text-[11px] text-slate-400 mt-1 truncate">
                {paper.authors.slice(0, 2).join(', ')}
                {paper.authors.length > 2 ? ' et al.' : ''} · {paper.year}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/90 text-[10px] text-slate-300">
                  {paper.source === 'pdf'
                    ? `PDF · ${paper.pageCount}p`
                    : paper.source === 'openalex'
                    ? 'OpenAlex'
                    : paper.venue}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompare(paper.id);
                  }}
                  title={isCompared ? 'Remove from comparison' : 'Add to comparison matrix'}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                    isCompared
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Layers className="w-2.5 h-2.5" />
                  {isCompared ? 'Compared' : 'Compare'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Engine Status Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/50 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>
            Engine:{' '}
            <strong className="text-slate-200">
              {llmConfig.provider === 'local-nlp'
                ? 'Local NLP'
                : llmConfig.provider === 'gemini'
                ? 'Gemini API'
                : 'OpenAI API'}
            </strong>
          </span>
        </div>
        <button
          onClick={onOpenSettings}
          className="text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
        >
          Configure
        </button>
      </div>
    </aside>
  );
};
