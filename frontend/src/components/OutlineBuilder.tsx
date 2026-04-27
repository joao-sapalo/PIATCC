import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { generateOutline } from '../services/groqService';
import { TCCProject, OutlineSection } from '../types';

interface Props {
  project: TCCProject | null;
  onUpdateProject?: (p: TCCProject) => void;
}

const OutlineBuilder: React.FC<Props> = ({ project, onUpdateProject }) => {
  const [loading, setLoading]   = useState(false);
  const [outline, setOutline]   = useState<OutlineSection[]>(project?.outline || []);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    if (project?.outline?.length) setOutline(project.outline);
  }, [project]);

  const generate = async () => {
    if (!project) return;
    setLoading(true);
    try {
      const data = await generateOutline(project.title, project.area);
      const fmt: OutlineSection[] = data.map((item: any) => ({ ...item, status: 'pending' as const }));
      setOutline(fmt);
      onUpdateProject?.({ ...project, outline: fmt });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const toggle = (idx: number) => {
    const next = outline.map((s, i) => i === idx ? { ...s, status: s.status === 'completed' ? 'pending' as const : 'completed' as const } : s);
    setOutline(next);
    if (project) onUpdateProject?.({ ...project, outline: next });
  };

  const remove = (idx: number) => {
    const next = outline.filter((_, i) => i !== idx);
    setOutline(next);
    if (project) onUpdateProject?.({ ...project, outline: next });
  };

  if (!project) {
    return (
      <div className="flex items-center gap-4 p-5 bg-brand-50 dark:bg-brand-900/20 rounded-xl border border-brand-100 dark:border-brand-900/30">
        <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center shrink-0">
          <span className="material-symbols-rounded icon-filled text-brand-500 text-[20px]">account_tree</span>
        </div>
        <div>
          <p className="font-semibold text-slate-800 dark:text-white text-sm">Aguardando tema definido</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Complete a etapa de Ideação primeiro.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-500 mb-1">Etapa 2 de 2</p>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Arquitetura do TCC</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sumário para: <span className="font-semibold text-slate-600 dark:text-slate-300">"{project.title}"</span>
          </p>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary shrink-0 text-sm">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <span className="material-symbols-rounded icon-filled text-[16px]">auto_awesome</span>}
          {outline.length > 0 ? 'Regenerar' : 'Gerar Sumário'}
        </button>
      </div>

      {outline.length > 0 ? (
        <div className="space-y-2">
          {outline.map((s, idx) => (
            <div
              key={idx}
              className={`border rounded-xl overflow-hidden transition-all ${
                expanded === idx
                  ? 'border-brand-300 dark:border-brand-700'
                  : 'border-slate-200 dark:border-[#1e2535]'
              } bg-white dark:bg-[#161b27]`}
            >
              <div className="flex items-center">
                <button
                  onClick={() => setExpanded(expanded === idx ? null : idx)}
                  className="flex-1 flex items-center gap-4 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-[#1a2035] transition-all"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                    expanded === idx ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-[#1e2535] text-slate-500 dark:text-slate-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`font-semibold text-sm ${s.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800 dark:text-white'}`}>
                      {s.title}
                    </span>
                    {s.status === 'completed' && (
                      <span className="ml-2 text-[11px] font-semibold text-green-500">✓ Concluído</span>
                    )}
                  </div>
                  <span className="material-symbols-rounded text-slate-400 text-[18px] shrink-0">
                    {expanded === idx ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                <button
                  onClick={() => toggle(idx)}
                  className={`p-3 mr-2 rounded-lg transition-all ${
                    s.status === 'completed'
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-500'
                      : 'text-slate-300 dark:text-slate-600 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20'
                  }`}
                  title={s.status === 'completed' ? 'Marcar pendente' : 'Marcar concluído'}
                >
                  <span className="material-symbols-rounded icon-filled text-[20px]">
                    {s.status === 'completed' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              </div>

              {expanded === idx && (
                <div className="px-5 pb-5 pt-0 border-t border-slate-100 dark:border-[#1e2535]">
                  <div className="ml-12 space-y-4 pt-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#0f1117] rounded-lg p-4">
                      {s.description}
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggle(idx)}
                        className={`text-xs font-semibold px-3 py-2 rounded-lg border transition-all ${
                          s.status === 'completed'
                            ? 'border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                            : 'border-brand-200 dark:border-brand-900/30 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 hover:bg-brand-500 hover:text-white hover:border-brand-500'
                        }`}
                      >
                        {s.status === 'completed' ? 'Marcar Pendente' : 'Marcar Concluído'}
                      </button>
                      <button
                        onClick={() => remove(idx)}
                        className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors px-3 py-2"
                      >
                        Remover seção
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="border-2 border-dashed border-slate-200 dark:border-[#1e2535] rounded-xl p-12 text-center space-y-4">
          <span className="material-symbols-rounded text-slate-300 dark:text-slate-600 text-[40px]">account_tree</span>
          <div>
            <p className="font-semibold text-slate-600 dark:text-slate-400">Sumário vazio</p>
            <p className="text-sm text-slate-400 mt-1">Clique em "Gerar Sumário" para criar a estrutura do seu TCC.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutlineBuilder;
