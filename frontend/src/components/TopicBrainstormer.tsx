import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { brainstormTopics } from '../services/groqService';
import { BrainstormResult, TCCProject } from '../types';

interface Props { onProjectStart: (project: TCCProject) => void; }

const TopicBrainstormer: React.FC<Props> = ({ onProjectStart }) => {
  const [area, setArea]           = useState('');
  const [interests, setInterests] = useState('');
  const [loading, setLoading]     = useState(false);
  const [results, setResults]     = useState<BrainstormResult[]>([]);

  const go = async () => {
    if (!area || !interests) return;
    setLoading(true);
    try { setResults(await brainstormTopics(area, interests)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6 page-enter">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500 mb-1">Etapa 1 de 2</p>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Ideação Estratégica</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Informe sua área e interesses para gerar temas de pesquisa viáveis com IA.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Área Académica</label>
          <input
            type="text"
            placeholder="Ex: Psicologia Organizacional"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="input-base"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Foco de Interesse</label>
          <input
            type="text"
            placeholder="Ex: Burnout, Home Office"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="input-base"
          />
        </div>
      </div>

      <button
        onClick={go}
        disabled={loading || !area || !interests}
        className="btn-primary"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <span className="material-symbols-rounded icon-filled text-[18px]">auto_awesome</span>}
        {loading ? 'Gerando...' : 'Gerar Temas de Impacto'}
      </button>

      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-brand-500 inline-block" />
            Sugestões da IA
          </h3>
          {results.map((res, i) => (
            <div key={i} className="border border-slate-200 dark:border-[#1e2535] rounded-xl p-5 hover:border-brand-300 dark:hover:border-brand-700 transition-all space-y-4">
              <h4 className="font-semibold text-slate-800 dark:text-white leading-snug">{res.topic}</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-[#0f1117] rounded-lg p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Relevância</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">"{res.justification}"</p>
                </div>
                <div className="bg-brand-50 dark:bg-brand-900/20 rounded-lg p-4 border border-brand-100 dark:border-brand-900/30">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-500 mb-1.5">Problema Central</p>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{res.problem}</p>
                </div>
              </div>

              <button
                onClick={() => onProjectStart({ title: res.topic, theme: res.problem, area, objectives: [], outline: [] })}
                className="btn-primary text-sm"
              >
                <span className="material-symbols-rounded icon-filled text-[16px]">check_circle</span>
                Selecionar este tema
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopicBrainstormer;
