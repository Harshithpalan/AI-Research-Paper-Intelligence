import React, { useState } from 'react';
import { BookOpen, Loader2, Send, Sparkles } from 'lucide-react';
import { answerPaperQuestion } from '../services/intelligenceEngine';
import type { ChatMessage, LLMConfig, Paper } from '../types/paper';

interface AskPaperChatProps {
  paper: Paper;
  llmConfig: LLMConfig;
  messages: ChatMessage[];
  onAppendMessages: (msgs: ChatMessage[]) => void;
}

const QUICK_PROMPTS = [
  'What is the core novel contribution and how does it improve over prior baselines?',
  'What datasets and quantitative metrics are reported?',
  'What are the main limitations or computational bottlenecks?',
  'Explain the methodology or architecture step-by-step.',
];

export const AskPaperChat: React.FC<AskPaperChatProps> = ({
  paper,
  llmConfig,
  messages,
  onAppendMessages,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    };
    onAppendMessages([userMsg]);
    setInput('');
    setLoading(true);

    try {
      const result = await answerPaperQuestion(paper, q, llmConfig);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.answer,
        excerpts: result.excerpts,
        provider: result.provider,
        timestamp: new Date().toISOString(),
      };
      onAppendMessages([assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[540px] rounded-2xl border border-slate-800 bg-slate-950/80 overflow-hidden">
      {/* Quick Prompts */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-900/50 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => ask(q)}
            disabled={loading}
            className="px-2.5 py-1 rounded-full bg-slate-800/90 hover:bg-indigo-500/20 hover:text-indigo-200 border border-slate-700/60 text-[11px] text-slate-300 transition-colors cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-2">
            <Sparkles className="w-7 h-7 text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-200">
              Ask grounded questions about &ldquo;{paper.title}&rdquo;
            </h3>
            <p className="text-xs text-slate-400 max-w-md">
              Every answer retrieves the most relevant sections and pages from the paper so you can verify
              claims directly against the source text.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 border border-slate-800 text-slate-200'
              }`}
            >
              {m.content}
            </div>

            {m.excerpts && m.excerpts.length > 0 && (
              <div className="mt-2 max-w-[85%] space-y-1.5">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-cyan-400" />
                  Grounded Source Excerpts
                </div>
                {m.excerpts.map((ex, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-400"
                  >
                    <div className="flex items-center justify-between text-cyan-300 font-medium mb-1">
                      <span>
                        [{i + 1}] {ex.sectionTitle} · p.{ex.page}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {Math.round(ex.relevance * 100)}% match
                      </span>
                    </div>
                    <p className="line-clamp-3 leading-relaxed">{ex.snippet}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            Retrieving paper sections and synthesizing answer…
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="p-3 border-t border-slate-800 bg-slate-900/70 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about equations, hyperparameters, baselines, or limitations…"
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Ask
        </button>
      </form>
    </div>
  );
};
