import React, { useState, useEffect } from 'react';
import { AppTab, TCCProject, User as UserType } from './types';
import Auth from './components/Auth';
import Feed from './components/Feed';
import Community from './components/Community';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import TopicBrainstormer from './components/TopicBrainstormer';
import OutlineBuilder from './components/OutlineBuilder';
import WritingAssistant from './components/WritingAssistant';
import CitationManager from './components/CitationManager';
import Notes from './components/Notes';
import api from './services/api';

interface Notification { id: number; text: string; icon: string }

const AI_TOOLS: { id: AppTab; label: string; icon: string }[] = [
  { id: AppTab.Brainstorm, label: 'Ideação',   icon: 'lightbulb' },
  { id: AppTab.Outline,   label: 'Estrutura', icon: 'account_tree' },
  { id: AppTab.Writing,   label: 'Redação',   icon: 'edit_note' },
  { id: AppTab.Citations, label: 'Citações',  icon: 'format_quote' },
];

const NAV: { id: AppTab; label: string; icon: string }[] = [
  { id: AppTab.Home,      label: 'Início',     icon: 'home' },
  { id: AppTab.Community, label: 'Comunidade', icon: 'forum' },
  { id: AppTab.AILab,     label: 'Isabel',     icon: 'auto_awesome' },
  { id: AppTab.Notes,     label: 'Notas',      icon: 'description' },
  { id: AppTab.Profile,   label: 'Perfil',     icon: 'person' },
];

const AILabContent: React.FC<{ aiTab: AppTab; setAiTab: (tab: AppTab) => void; project: TCCProject | null; onProjectStart: (p: TCCProject) => void; onProjectUpdate: (p: TCCProject) => void }> = ({ aiTab, setAiTab, project, onProjectStart, onProjectUpdate }) => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const updateTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const bgColor = isDark ? '#1e293b' : 'white';
  const textColor = isDark ? 'white' : '#1e293b';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? '#334155' : '#e2e8f0';
  const tabBg = isDark ? '#0f172a' : '#f8fafc';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: textColor }}>Isabel - Assistente IA</h1>
        <p style={{ fontSize: '14px', color: textSecondary, marginTop: '2px' }}>Ferramentas de inteligência artificial para o seu TCC</p>
      </div>
      <div style={{ display: 'flex', gap: '4px', padding: '4px', borderRadius: '12px', border: `1px solid ${borderColor}`, backgroundColor: tabBg }}>
        {AI_TOOLS.map(t => (
          <button
            key={t.id}
            onClick={() => setAiTab(t.id)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px',
              borderRadius: '8px',
              border: 'none',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              backgroundColor: aiTab === t.id ? '#3b82f6' : 'transparent',
              color: aiTab === t.id ? 'white' : textSecondary,
            }}
          >
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>
      <div style={{ backgroundColor: bgColor, borderRadius: '12px', border: `1px solid ${borderColor}`, padding: '20px' }}>
        {aiTab === AppTab.Brainstorm && <TopicBrainstormer onProjectStart={onProjectStart} />}
        {aiTab === AppTab.Outline && <OutlineBuilder project={project} onUpdateProject={onProjectUpdate} />}
        {aiTab === AppTab.Writing && <WritingAssistant project={project} />}
        {aiTab === AppTab.Citations && <CitationManager />}
      </div>
    </div>
  );
};

const getNav = (user: UserType | null) => {
  const nav = [...NAV];
  if (user?.role === 'admin') {
    nav.splice(1, 0, { id: AppTab.Dashboard, label: 'Dashboard', icon: 'dashboard' });
  }
  return nav;
};

const App: React.FC = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [tab, setTab] = useState<AppTab>(AppTab.Home);
  const [aiTab, setAiTab] = useState<AppTab>(AppTab.Brainstorm);
  const [project, setProject] = useState<TCCProject | null>(null);
  const [search, setSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [lightMode, setLightMode] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([
    { id: 1, text: 'Bem-vindo ao PIATCC! Comece pela ideação do seu TCC.', icon: 'celebration' },
    { id: 2, text: 'Dica: use a Isabel para refinar os seus rascunhos.', icon: 'lightbulb' },
  ]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('#notif-container')) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (lightMode) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [lightMode]);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const response = await api.get('/auth/me');
          const user = response.data.data;
          const avatar = user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=3b82f6`;
          setUser({ ...user, avatar, institution: 'Instituição Pública' });
          setLoggedIn(true);
        } catch (error) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
      setCheckingAuth(false);
    };
    checkAuth();
  }, []);

  const handleProjectStart = (p: TCCProject) => {
    setProject(p);
    setTab(AppTab.Profile);
  };

  const handleProjectUpdate = (p: TCCProject) => {
    setProject(prev => prev ? { ...prev, ...p } : p);
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignore
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setLoggedIn(false);
    setUser(null);
  };

  if (checkingAuth) return <div className="min-h-screen bg-slate-50 dark:bg-canvas-dark flex items-center justify-center text-brand-500"><div className="w-8 h-8 rounded-full border-4 border-current border-r-transparent animate-spin"/></div>;

  if (!loggedIn) {
    return <Auth lightMode={lightMode} onLogin={(u) => { setUser(u); setLoggedIn(true); }} />;
  }

  const renderContent = () => {
    switch (tab) {
      case AppTab.Home:
        return <Feed searchQuery={search} onSelectTheme={() => { setTab(AppTab.AILab); setAiTab(AppTab.Brainstorm); }} user={user} />;
      case AppTab.Dashboard:
        return <Dashboard user={user!} project={project} onNavigate={setTab} />;
      case AppTab.Community:
        return <Community user={user!} />;
      case AppTab.Profile:
        return user ? (
          <Profile user={user} project={project} onNavigate={setTab} onUpdateUser={setUser} />
        ) : (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: '#64748b' }}>A carregar perfil...</p>
          </div>
        );
      case AppTab.Notes:
        return <Notes />;
      case AppTab.AILab:
        return (
          <AILabContent aiTab={aiTab} setAiTab={setAiTab} project={project} onProjectStart={handleProjectStart} onProjectUpdate={handleProjectUpdate} />
        );
      default:
        return <Feed searchQuery={search} onSelectTheme={() => {}} user={user} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-canvas-dark text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-white dark:bg-panel-dark border-r border-slate-200 dark:border-ink-900 sticky top-0 h-screen z-50 shrink-0 shadow-sm">
        <div className="px-6 py-6 flex items-center gap-3 border-b border-slate-100 dark:border-ink-900">
          <div className="w-10 h-10 bg-brand-500/10 border border-brand-500/20 rounded-xl flex items-center justify-center shadow-sm">
            <span className="msr filled text-brand-500 text-[20px]">school</span>
          </div>
          <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">PIATCC</span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {getNav(user).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`relative w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all text-sm font-semibold ${
                tab === item.id 
                  ? 'bg-brand-500 text-white shadow-soft pointer-events-none' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-brand-500 hover:bg-brand-500/5'
              }`}
            >
              <span className={`msr text-[22px] ${tab === item.id ? 'filled' : ''}`}>{item.icon}</span>
              {item.label}
              {tab === item.id && (
                <span className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full" />
              )}
            </button>
          ))}

          <div className="my-4 border-t border-slate-100 dark:border-ink-900" />
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-[0.15em] px-4 mb-3">Assistente Isabel</p>
          {AI_TOOLS.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(AppTab.AILab); setAiTab(t.id); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-xs font-semibold ${
                tab === AppTab.AILab && aiTab === t.id 
                  ? 'text-brand-500 bg-brand-500/10 shadow-sm' 
                  : 'text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className={`msr text-[18px] ${tab === AppTab.AILab && aiTab === t.id ? 'filled' : ''}`}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-ink-900 space-y-2">
          <div className="flex items-center gap-3 px-4 py-3 bg-brand-500/5 border border-brand-500/10 rounded-2xl">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center">
              <span className="msr filled text-brand-500 text-[18px]">workspace_premium</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-brand-600 dark:text-brand-400">Plano Pro</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Acesso ilimitado</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-500 hover:bg-rose-500/5 transition-all"
          >
            <span className="msr text-[18px]">logout</span>
            Sair da conta
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-canvas-dark/80 backdrop-blur-xl border-b border-slate-200 dark:border-ink-900 px-4 lg:px-8 py-4 flex items-center gap-4">
          <div className="lg:hidden flex items-center gap-2 mr-2">
            <div className="w-9 h-9 bg-brand-500 border border-brand-500/20 rounded-xl flex items-center justify-center shadow-soft">
              <span className="msr filled text-white text-[18px]">school</span>
            </div>
          </div>

          <div className="flex-1 hidden sm:block max-w-md">
            <div className="relative group">
              <span className="msr absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 text-[20px] transition-colors">search</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar projetos, temas ou orientadores..."
                className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-panel-dark border border-slate-200 dark:border-ink-900 hover:border-slate-300 dark:hover:border-slate-700 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/5 rounded-2xl text-sm outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

            <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={() => setLightMode(!lightMode)}
              className="p-2.5 text-slate-500 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-all"
              title={lightMode ? 'Modo escuro' : 'Modo claro'}
            >
              <span className="msr text-[24px]">{lightMode ? 'light_mode' : 'dark_mode'}</span>
            </button>

            <div className="relative" id="notif-container">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 text-slate-500 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-all"
              >
                <span className="msr text-[24px]">notifications</span>
                {notifs.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-canvas-dark ring-2 ring-rose-500/20" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-panel-dark border border-slate-200 dark:border-ink-900 rounded-2xl shadow-soft-lg p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">Notificações</span>
                    {notifs.length > 0 && (
                      <button onClick={() => setNotifs([])} className="text-xs font-semibold text-brand-500 hover:text-brand-600 transition-colors">Limpar todas</button>
                    )}
                  </div>
                  {notifs.length > 0 ? (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                      {notifs.map(n => (
                        <div key={n.id} className="group flex items-start gap-3 p-3 bg-slate-50 dark:bg-canvas-dark/50 border border-slate-100 dark:border-ink-900 rounded-xl hover:border-brand-500/30 transition-all">
                          <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
                            <span className="msr text-brand-500 text-[18px]">{n.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">{n.text}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">Agora mesmo</span>
                          </div>
                          <button onClick={() => setNotifs(p => p.filter(x => x.id !== n.id))} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all">
                            <span className="msr text-[16px]">close</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 bg-slate-50 dark:bg-canvas-dark rounded-full flex items-center justify-center mx-auto mb-3">
                        <span className="msr text-slate-300 dark:text-slate-700 text-[24px]">notifications_off</span>
                      </div>
                      <p className="text-xs text-slate-400">Tudo em dia!</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="w-px h-6 bg-slate-200 dark:bg-ink-900 mx-1 hidden sm:block" />

            <button
              onClick={() => setTab(AppTab.Profile)}
              className="flex items-center gap-2.5 p-1.5 pr-4 bg-slate-50 dark:bg-panel-dark border border-slate-200 dark:border-ink-900 hover:border-brand-500/50 rounded-2xl transition-all active:scale-95 group"
            >
              <div className="relative">
                <img src={user?.avatar} alt="" className="w-8 h-8 rounded-xl object-cover border-2 border-transparent group-hover:border-brand-500/20 transition-all" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-panel-dark rounded-full" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{user?.name?.split(' ')[0]}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Académico</p>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-8 max-w-5xl w-full mx-auto pb-32 lg:pb-12">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-6 left-4 right-4 bg-white/90 dark:bg-panel-dark/90 backdrop-blur-xl border border-slate-200 dark:border-ink-900 px-4 py-3 flex rounded-3xl shadow-soft-lg z-50 overflow-hidden">
        {getNav(user).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex-1 flex flex-col items-center gap-1.5 transition-all duration-300 ${
                active ? 'text-brand-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <div className={`p-2 rounded-xl transition-all ${active ? 'bg-brand-500/10' : ''}`}>
                <span className={`msr text-[26px] ${active ? 'filled' : ''}`}>{item.icon}</span>
              </div>
              <span className={`text-[10px] font-bold tracking-wide uppercase transition-all ${active ? 'opacity-100 transform scale-100' : 'opacity-0 transform scale-90 h-0'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default App;
