import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { formatCitation } from '../services/groqService';

const CitationManager: React.FC = () => {
  const [source, setSource]   = useState('');
  const [result, setResult]   = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState(false);

  const format = async () => {
    if (!source.trim()) return;
    setLoading(true);
    try { setResult(await formatCitation(source)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 page-enter">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500 mb-1">Normas Académicas</p>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Citações e Referências</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Formata automaticamente referências em ABNT, APA e Vancouver.
        </p>
      </div>

      {/* Normas info */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'ABNT', desc: 'Padrão brasileiro NBR 6023', color: '#3366ef' },
          { label: 'APA',  desc: 'American Psychological Assoc.', color: '#10b981' },
          { label: 'Vancouver', desc: 'Ciências biomédicas', color: '#f59e0b' },
        ].map(n => (
          <div key={n.label} className="card p-4 text-center">
            <span className="inline-block font-bold text-base mb-1" style={{ color: n.color }}>{n.label}</span>
            <p className="text-[11px] text-slate-400 leading-snug">{n.desc}</p>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Dados da fonte</label>
        <textarea
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="Cole aqui o link, nome do autor, título do livro ou qualquer informação disponível sobre a fonte..."
          className="input-base"
          style={{ minHeight: 120 }}
        />
      </div>

      <div className="flex justify-end">
        <button onClick={format} disabled={loading || !source.trim()} className="btn-primary">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <span className="material-symbols-rounded icon-filled text-[18px]">format_quote</span>}
          {loading ? 'Formatando...' : 'Formatar Referência'}
        </button>
      </div>

      {result && (
        <div className="border border-brand-200 dark:border-brand-900/40 bg-brand-50 dark:bg-brand-900/15 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-2">
              <span className="material-symbols-rounded icon-filled text-[16px]">check_circle</span>
              Resultado
            </span>
            <button onClick={copy} className="flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:text-brand-700 transition-colors">
              <span className="material-symbols-rounded text-[14px]">{copied ? 'check' : 'content_copy'}</span>
              {copied ? 'Copiado!' : 'Copiar tudo'}
            </button>
          </div>
          <div className="bg-white dark:bg-[#161b27] rounded-lg p-4 border border-slate-200 dark:border-[#1e2535] text-sm text-slate-700 dark:text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200 dark:border-[#1e2535]">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-rounded icon-filled text-brand-500 text-[16px]">info</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-0.5">Citação direta</p>
            <p className="text-xs text-slate-500 leading-relaxed">Citações com mais de 3 linhas precisam de recuo de 4 cm e fonte menor.</p>
          </div>
        </div>
        <div className="flex gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0f1117] border border-slate-200 dark:border-[#1e2535]">
          <div className="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-rounded icon-filled text-green-500 text-[16px]">sort_by_alpha</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-0.5">Ordem das referências</p>
            <p className="text-xs text-slate-500 leading-relaxed">Liste as referências em ordem alfabética ao final do documento.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitationManager;
