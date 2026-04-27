import React, { useState, useEffect } from 'react';
import { FeedItem as IFeedItem, User } from '../types';
import { Loader2 } from 'lucide-react';

interface FeedProps {
  searchQuery: string;
  onSelectTheme: (theme: string) => void;
  user: User | null;
}

const ALL_AREAS = ['Todos', 'Tecnologia', 'Administração', 'Direito', 'Psicologia', 'Educação', 'Engenharia'];

const ALL_ITEMS: IFeedItem[] = [
  { id: '1', title: 'Adoção de IA no Ensino Superior', author: 'Ana Costa', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Ana%20Costa', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=250&fit=crop', area: 'Educação', views: '2.5k', description: 'Uma análise sobre como as universidades estão a reagir à inteligência artificial.', color: '#3366ef', tags: ['IA', 'Universidade'] },
  { id: '2', title: 'Impactos no Varejo Moçambicano', author: 'Carlos Mendes', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Carlos%20Mendes', image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=250&fit=crop', area: 'Administração', views: '1.2k', description: 'Estudo de caso do comércio local na província de Maputo pós pandemia.', color: '#f59e0b', tags: ['Economia', 'Gestão'] },
  { id: '3', title: 'Algoritmos de Machine Learning para E-commerce', author: 'Pedro Santos', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=PS&backgroundColor=8b5cf6', image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=250&fit=crop', area: 'Tecnologia', views: '3.1k', description: 'Implementação de algoritmos de ML para recomendação de produtos em plataformas de e-commerce.', color: '#8b5cf6', tags: ['ML', 'Python'] },
  { id: '4', title: 'Segurança de Redes Corporativas', author: 'Maria Silva', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=MS&backgroundColor=ef4444', image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=250&fit=crop', area: 'Tecnologia', views: '1.8k', description: 'Análise das vulnerabilidades em redes corporativas e estratégias de proteção.', color: '#ef4444', tags: ['Segurança', 'Redes'] },
  { id: '5', title: 'Responsabilidade Civil no Ambiente Digital', author: 'Dr. João', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=JJ&backgroundColor=059669', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=250&fit=crop', area: 'Direito', views: '980', description: 'Estudo sobre a responsabilidade civil por erros médicos em ambientes digitais de saúde.', color: '#059669', tags: ['Direito', 'Digital'] },
  { id: '6', title: 'Desenvolvimento de Apps Móveis em Flutter', author: 'Rui Costa', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=RC&backgroundColor=3b82f6', image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=250&fit=crop', area: 'Tecnologia', views: '2.3k', description: 'Estudo comparativo entre Flutter e React Native para desenvolvimento de apps móveis.', color: '#3b82f6', tags: ['Mobile', 'Flutter'] },
  { id: '7', title: 'Impacto da Tecnologia na Saúde Mental', author: 'Sofia Almeida', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=SA&backgroundColor=ec4899', image: 'https://images.unsplash.com/photo-1506755855567-92ff770e8d00?w=400&h=250&fit=crop', area: 'Psicologia', views: '1.5k', description: 'Análise do impacto do uso excessivo de redes sociais na saúde mental de adolescentes.', color: '#ec4899', tags: ['Psicologia', 'Tecnologia'] },
  { id: '8', title: 'Gestão de Projetos com Metodologias Ágeis', author: 'Fernando Lima', avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=FL&backgroundColor=f59e0b', image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=250&fit=crop', area: 'Administração', views: '2.8k', description: 'Implementação de Scrum e Kanban em empresas de tecnologia moçambicanas.', color: '#f59e0b', tags: ['Gestão', 'Ágil'] },
];

const courseToAreaMap: Record<string, string> = {
  informatica: 'Tecnologia',
  administracao: 'Administração',
  direito: 'Direito',
  psicologia: 'Psicologia',
  educacao: 'Educação',
  engenharia: 'Engenharia',
};

const Feed: React.FC<FeedProps> = ({ searchQuery, onSelectTheme, user }) => {
  const userArea = user?.course ? courseToAreaMap[user.course] || null : null;
  const [activeArea, setActiveArea] = useState(userArea || 'Todos');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', area: '', description: '', author: '', institution: '' });
  const [isDark, setIsDark] = useState(true);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<IFeedItem[]>([]);

  useEffect(() => {
    let sortedItems = [...ALL_ITEMS];
    
    if (userArea) {
      sortedItems = sortedItems.sort((a, b) => {
        const aMatches = a.area === userArea ? 0 : 1;
        const bMatches = b.area === userArea ? 0 : 1;
        return aMatches - bMatches;
      });
    }
    
    setItems(sortedItems);
  }, [userArea]);

  useEffect(() => {
    const updateTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const modalBg = isDark ? '#1e293b' : 'white';
  const modalText = isDark ? 'white' : '#1e293b';
  const modalTextSecondary = isDark ? '#94a3b8' : '#64748b';
  const modalBorder = isDark ? '#334155' : '#e2e8f0';
  const modalInputBg = isDark ? '#0f172a' : 'white';

  const handlePublishProject = () => {
    if (!newProject.title || !newProject.area || !newProject.description) return;
    
    const project: IFeedItem = {
      id: Date.now().toString(),
      title: newProject.title,
      author: newProject.author || 'Anónimo',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newProject.author || 'Anónimo')}&backgroundColor=3b82f6`,
      image: `https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop`,
      area: newProject.area,
      views: '0',
      description: newProject.description,
      color: '#10b981',
      tags: ['TCC', 'Públicado']
    };
    
    setItems([project, ...items]);
    setShowPublishModal(false);
    setNewProject({ title: '', area: '', description: '', author: '', institution: '' });
  };

  useEffect(() => {
    // mock delay
  }, []);

  const filtered = items.filter(item => {
    const matchArea = activeArea === 'Todos' || item.area === activeArea;
    const matchSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchArea && matchSearch;
  });

  return (
    <div className="space-y-10 page-enter fade-up pb-32">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-white dark:bg-panel-dark p-6 lg:p-8 rounded-3xl border border-slate-200 dark:border-ink-900 shadow-sm">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Explorar Pesquisas</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Encontre inspiração e referências para o seu Trabalho de Conclusão de Curso.</p>
        </div>
      </div>

      {/* Floating Publish Button */}
      <button
        onClick={() => setShowPublishModal(true)}
        style={{
          position: 'fixed',
          bottom: '100px',
          right: '32px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          boxShadow: '0 4px 20px rgba(59, 130, 246, 0.5)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          fontWeight: '300',
          zIndex: 50,
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.boxShadow = '0 6px 25px rgba(59, 130, 246, 0.6)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.5)';
        }}
      >
        +
      </button>

      {/* Publish Modal */}
      {showPublishModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div style={{
            backgroundColor: modalBg, borderRadius: '16px', padding: '24px', maxWidth: '500px', width: '100%',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: `1px solid ${modalBorder}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: modalText }}>Publicar Projeto</h2>
              <button onClick={() => setShowPublishModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '28px', color: modalTextSecondary, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: modalTextSecondary, marginBottom: '6px' }}>Título do Projeto *</label>
                <input
                  type="text"
                  value={newProject.title}
                  onChange={e => setNewProject({...newProject, title: e.target.value})}
                  placeholder="Ex: Impacto da IA na Educação"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `1px solid ${modalBorder}`, fontSize: '14px', outline: 'none', backgroundColor: modalInputBg, color: modalText }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: modalTextSecondary, marginBottom: '6px' }}>Área Académica *</label>
                <select
                  value={newProject.area}
                  onChange={e => setNewProject({...newProject, area: e.target.value})}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `1px solid ${modalBorder}`, fontSize: '14px', outline: 'none', backgroundColor: modalInputBg, color: modalText }}
                >
                  <option value="">Selecione uma área</option>
                  {ALL_AREAS.slice(1).map(area => <option key={area} value={area}>{area}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: modalTextSecondary, marginBottom: '6px' }}>Autor</label>
                <input
                  type="text"
                  value={newProject.author}
                  onChange={e => setNewProject({...newProject, author: e.target.value})}
                  placeholder="Seu nome"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `1px solid ${modalBorder}`, fontSize: '14px', outline: 'none', backgroundColor: modalInputBg, color: modalText }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: modalTextSecondary, marginBottom: '6px' }}>Descrição *</label>
                <textarea
                  value={newProject.description}
                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                  placeholder="Descreva brevemente o seu projeto..."
                  rows={4}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: `1px solid ${modalBorder}`, fontSize: '14px', outline: 'none', resize: 'vertical', backgroundColor: modalInputBg, color: modalText }}
                />
              </div>
              <button
                onClick={handlePublishProject}
                disabled={!newProject.title || !newProject.area || !newProject.description}
                style={{
                  width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
                  backgroundColor: newProject.title && newProject.area && newProject.description ? '#10b981' : '#cbd5e1',
                  color: 'white', fontWeight: '600', cursor: newProject.title && newProject.area && newProject.description ? 'pointer' : 'not-allowed',
                  fontSize: '14px'
                }}
              >
                Publicar Projeto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Area filter */}
      <div className="flex flex-col gap-4">
        <label className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em] ml-2">Filtre por Área Acadêmica</label>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 mask-fade-right">
          {ALL_AREAS.map(area => {
            const active = activeArea === area;
            return (
              <button
                key={area}
                onClick={() => setActiveArea(area)}
                className={`shrink-0 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all border ${
                  active
                    ? 'bg-brand-600 border-brand-600 text-white shadow-soft'
                    : 'bg-white dark:bg-panel-dark border-slate-200 dark:border-ink-900 text-slate-500 dark:text-slate-400 hover:border-brand-500/50 hover:text-brand-600'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(item => (
          <div key={item.id} className="card card-hover group cursor-pointer active:scale-95">
            {item.image && (
              <div className="h-40 overflow-hidden">
                <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            )}
            <div className="p-6 flex flex-col h-full">
              <div className="flex items-start justify-between gap-4 mb-5">
                <span
                  className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm"
                  style={{ background: item.color + '15', color: item.color, border: `1px solid ${item.color}25` }}
                >
                  {item.area}
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 dark:bg-canvas-dark border border-slate-100 dark:border-ink-900 rounded-xl">
                  <span className="msr text-[15px] text-slate-400">visibility</span>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{item.views}</span>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="font-black text-slate-900 dark:text-white text-lg leading-tight mb-3 group-hover:text-brand-600 transition-colors">{item.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 font-medium">{item.description}</p>
              </div>

              <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100 dark:border-ink-900/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-canvas-dark border border-slate-200 dark:border-ink-900 flex items-center justify-center shadow-inner overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${item.author}&backgroundColor=transparent`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black text-slate-900 dark:text-white leading-none">{item.author}</p>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-1">Autor</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {item.tags?.slice(0, 2).map((tag: string) => (
                    <span key={tag} className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-canvas-dark text-[10px] font-bold text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-ink-900">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-24">
          <Loader2 size={40} className="animate-spin text-brand-500" />
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-24 bg-white dark:bg-panel-dark rounded-[40px] border-2 border-dashed border-slate-200 dark:border-ink-900">
          <div className="w-20 h-20 bg-slate-50 dark:bg-canvas-dark rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <span className="msr text-slate-300 dark:text-slate-700 text-[48px]">search_off</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Sem resultados</h2>
          <p className="text-slate-500 dark:text-slate-500 font-medium max-w-xs mx-auto">Não encontramos nenhuma pesquisa com esses termos. Tente mudar os filtros ou a sua pesquisa.</p>
        </div>
      )}
    </div>
  );
};

export default Feed;
