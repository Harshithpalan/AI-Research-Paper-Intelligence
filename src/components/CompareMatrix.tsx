import React from 'react';
import { Layers, X } from 'lucide-react';
import type { Paper } from '../types/paper';

interface CompareMatrixProps {
  papers: Paper[];
  onRemoveCompare: (id: string) => void;
}

export const CompareMatrix: React.FC<CompareMatrixProps> = ({ papers, onRemoveCompare }) => {
  if (papers.length < 2) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2">
        <Layers className="w-8 h-8 text-cyan-400 mx-auto opacity-80" />
        <h3 className="text-sm font-semibold text-slate-200">Select at least 2 papers to compare</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Click the <strong>Compare</strong> badge on any paper in the left library sidebar to build a
          side-by-side literature comparison matrix.
        </p>
      </div>
    );
  }

  const rows: Array<{ label: string; render: (p: Paper) => React.ReactNode }> = [
    {
      label: 'Venue & Year',
      render: (p) => (
        <span className="text-xs text-slate-300">
          {p.venue} ({p.year}) · {p.citationCount.toLocaleString()} cites
        </span>
      ),
    },
    {
      label: 'Core Problem',
      render: (p) => (
        <p className="text-xs text-slate-300 leading-relaxed">
          {p.intelligence?.problemStatement ?? p.abstract.slice(0, 180)}
        </p>
      ),
    },
    {
      label: 'Methodology',
      render: (p) => (
        <p className="text-xs text-slate-300 leading-relaxed">
          {p.intelligence?.methodologySummary ?? '—'}
        </p>
      ),
    },
    {
      label: 'Datasets',
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          {(p.intelligence?.datasets ?? []).map((d) => (
            <span
              key={d}
              className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-cyan-300"
            >
              {d}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: 'Key Quantitative Results',
      render: (p) => (
        <ul className="space-y-1">
          {(p.intelligence?.metrics ?? []).slice(0, 3).map((m, i) => (
            <li key={i} className="text-xs text-slate-300">
              <span className="font-semibold text-emerald-300">{m.value}</span> {m.metric} on{' '}
              <span className="text-slate-200">{m.benchmark}</span>
            </li>
          ))}
          {(p.intelligence?.metrics.length ?? 0) === 0 && (
            <span className="text-xs text-slate-500">No metrics extracted</span>
          )}
        </ul>
      ),
    },
    {
      label: 'Key Limitations',
      render: (p) => (
        <ul className="space-y-1 list-disc list-inside text-xs text-slate-400">
          {(p.intelligence?.limitations ?? []).slice(0, 2).map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/70">
      <table className="w-full text-left border-collapse min-w-[680px]">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/80">
            <th className="p-3.5 text-xs font-semibold text-slate-400 w-44">Dimension</th>
            {papers.map((p) => (
              <th key={p.id} className="p-3.5 align-top min-w-[230px]">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-200 leading-snug">{p.title}</span>
                  <button
                    onClick={() => onRemoveCompare(p.id)}
                    title="Remove from compare"
                    className="p-1 rounded text-slate-500 hover:text-rose-400 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80">
          {rows.map((row) => (
            <tr key={row.label} className="hover:bg-slate-900/30">
              <td className="p-3.5 text-xs font-medium text-slate-400 align-top">{row.label}</td>
              {papers.map((p) => (
                <td key={p.id} className="p-3.5 align-top">
                  {row.render(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
