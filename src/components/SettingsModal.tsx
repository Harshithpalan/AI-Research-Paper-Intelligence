import React, { useState } from 'react';
import { Cpu, KeyRound, ShieldCheck, X } from 'lucide-react';
import type { LLMConfig } from '../types/paper';

interface SettingsModalProps {
  isOpen: boolean;
  config: LLMConfig;
  onSave: (config: LLMConfig) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  config,
  onSave,
  onClose,
}) => {
  const [provider, setProvider] = useState<LLMConfig['provider']>(config.provider);
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [model, setModel] = useState(config.model);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ provider, apiKey: apiKey.trim(), model: model.trim() });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-100">Intelligence Engine Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Analysis Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'local-nlp', label: 'Local NLP', sub: 'Zero key' },
                  { id: 'gemini', label: 'Gemini', sub: 'BYOK' },
                  { id: 'openai', label: 'OpenAI', sub: 'BYOK' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setProvider(opt.id);
                    if (opt.id === 'gemini') setModel('gemini-2.5-flash');
                    if (opt.id === 'openai') setModel('gpt-4o-mini');
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    provider === opt.id
                      ? 'bg-indigo-500/15 border-indigo-500 text-indigo-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[10px] opacity-75">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {provider !== 'local-nlp' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    {provider === 'gemini' ? 'Google AI Studio API Key' : 'OpenAI API Key'}
                  </span>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={provider === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Model ID</label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </>
          )}

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-2.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Local NLP runs 100% in your browser. Optional API keys are stored only in your browser&apos;s{' '}
              <code>localStorage</code> and sent directly to your chosen provider.
            </span>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950/50 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium cursor-pointer"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
