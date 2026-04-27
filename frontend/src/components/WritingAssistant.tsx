import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { polishText } from '../services/groqService';

interface Props {
  project?: { title: string, area: string } | null;
}

const WritingAssistant: React.FC<Props> = ({ project }) => {
  const [input, setInput]   = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState(false);

  const polish = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try { 
      setOutput(await polishText(input, project ? { title: project.title, area: project.area } : undefined)); 
    }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 page-enter">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500 mb-1">Isabel - Assistente de Redação</p>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Refinar Texto Académico</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Transforma rascunhos informais em texto científico com padrões ABNT.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Input */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Rascunho livre</label>
            <span className="text-[11px] font-mono text-slate-400">{input.length} caracteres</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escreva suas ideias sem preocupação com a forma..."
            className="input-base"
            style={{ minHeight: 320, resize: 'none' }}
          />
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-brand-600 dark:text-brand-400">Versão académica</label>
            {output && (
              <button onClick={copy} className="flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-700 transition-colors">
                <span className="material-symbols-rounded text-[14px]">{copied ? 'check' : 'content_copy'}</span>
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            )}
          </div>
          <div
            className="rounded-xl border p-4 bg-slate-50 dark:bg-[#0f1117] border-slate-200 dark:border-[#1e2535] text-sm text-slate-600 dark:text-slate-300 leading-relaxed overflow-y-auto"
            style={{ minHeight: 320 }}
          >
            {output
              ? <span className="whitespace-pre-wrap italic">{output}</span>
              : <span className="text-slate-400 dark:text-slate-600">O texto refinado aparecerá aqui...</span>
            }
          </div>
        </div>
      </div>

      {/* Actions row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/15 rounded-xl border border-amber-100 dark:border-amber-900/30 flex-1">
          <span className="material-symbols-rounded icon-filled text-amber-500 text-[18px] shrink-0 mt-0.5">gavel</span>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong className="text-slate-700 dark:text-slate-300">Nota:</strong> Este módulo reestrutura sentenças
            para conformidade com a norma culta e padrões ABNT para redação científica.
          </p>
        </div>
        <button
          onClick={polish}
          disabled={loading || !input.trim()}
          className="btn-primary shrink-0"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <span className="material-symbols-rounded icon-filled text-[18px]">auto_awesome</span>}
          {loading ? 'Refinando...' : 'Refinar Texto'}
        </button>
      </div>
    </div>
  );
};

export default WritingAssistant;
