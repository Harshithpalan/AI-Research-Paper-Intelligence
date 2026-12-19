import React, { useMemo, useState } from 'react';
import { Network, Sparkles } from 'lucide-react';
import type { Paper } from '../types/paper';

interface CitationGraphProps {
  paper: Paper;
}

interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: 'target' | 'concept' | 'reference';
  meta?: string;
}

export const CitationGraph: React.FC<CitationGraphProps> = ({ paper }) => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const { nodes, edges } = useMemo(() => {
    const cx = 360;
    const cy = 220;
    const list: GraphNode[] = [
      {
        id: 'target',
        label: paper.title.length > 36 ? paper.title.slice(0, 34) + '…' : paper.title,
        x: cx,
        y: cy,
        kind: 'target',
        meta: `${paper.venue} · ${paper.year} · ${paper.citationCount.toLocaleString()} citations`,
      },
    ];

    const concepts = (paper.intelligence?.concepts ?? paper.concepts).slice(0, 6);
    const refs = paper.references.slice(0, 5);

    concepts.forEach((c, idx) => {
      const angle = (-Math.PI / 2) + (idx / Math.max(1, concepts.length)) * Math.PI * 1.1 - 0.85;
      const r = 155;
      list.push({
        id: `concept-${idx}`,
        label: c,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        kind: 'concept',
        meta: 'Core Research Concept / Method',
      });
    });

    refs.forEach((ref, idx) => {
      const angle = (Math.PI / 2) + ((idx - (refs.length - 1) / 2) * 0.48);
      const r = 170;
      list.push({
        id: `ref-${idx}`,
        label: ref.title.length > 28 ? ref.title.slice(0, 26) + '…' : ref.title,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        kind: 'reference',
        meta: `${ref.authors ?? 'Cited Work'} (${ref.year ?? '—'}) · ${ref.relation ?? 'Foundational Reference'}`,
      });
    });

    const edgeList = list
      .filter((n) => n.id !== 'target')
      .map((n) => ({
        from: list[0],
        to: n,
      }));

    return { nodes: list, edges: edgeList };
  }, [paper]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">Citation & Concept Knowledge Graph</h3>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Target Paper
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Core Concepts
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Key References
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-950/90 border border-slate-800 overflow-hidden relative">
        <svg viewBox="0 0 720 440" className="w-full h-[380px] select-none">
          <defs>
            <radialGradient id="targetGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(99, 102, 241, 0.32)" />
              <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
            </radialGradient>
          </defs>

          <circle cx={360} cy={220} r={185} fill="url(#targetGlow)" />

          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={e.to.kind === 'concept' ? 'rgba(34, 211, 238, 0.3)' : 'rgba(251, 191, 36, 0.3)'}
              strokeWidth={1.5}
              strokeDasharray={e.to.kind === 'reference' ? '4 4' : undefined}
            />
          ))}

          {nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const fill =
              node.kind === 'target'
                ? '#4f46e5'
                : node.kind === 'concept'
                ? '#0891b2'
                : '#d97706';
            const radius = node.kind === 'target' ? 28 : 16;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer"
              >
                <circle
                  r={radius + (isSelected ? 4 : 0)}
                  fill={fill}
                  fillOpacity={0.22}
                  stroke={fill}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
                <circle r={node.kind === 'target' ? 10 : 6} fill={fill} />
                <text
                  y={radius + 14}
                  textAnchor="middle"
                  className="fill-slate-200 text-[10px] font-medium"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {selectedNode && (
          <div className="px-4 py-3 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-100">{selectedNode.label}</div>
                <div className="text-[11px] text-slate-400">{selectedNode.meta}</div>
              </div>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-[11px] text-slate-400 hover:text-slate-200"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
