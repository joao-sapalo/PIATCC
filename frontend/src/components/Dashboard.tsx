import React, { useState, useEffect } from 'react';
import { TCCProject, AppTab, User } from '../types';
import api from '../services/api';

interface DashboardProps {
  user: User;
  project: TCCProject | null;
  onNavigate: (tab: AppTab) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, project, onNavigate }) => {
  const [adminStats, setAdminStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const bgColor = isDark ? '#0f172a' : '#f8fafc';
  const textColor = isDark ? 'white' : '#1e293b';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? '#1e2535' : '#e2e8f0';
  const cardBg = isDark ? '#1e293b' : 'white';

  useEffect(() => {
    if (user.role === 'admin') {
      fetchAdminStats();
    }
  }, [user]);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const [statsRes, activityRes, chartRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/recent-activity'),
        api.get('/dashboard/users-chart'),
      ]);
      setAdminStats({
        stats: statsRes.data.data,
        activity: activityRes.data.data,
        chart: chartRes.data.data,
      });
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (user.role === 'admin') {
    if (loading) return <div style={{ padding: '20px', textAlign: 'center', color: textSecondary }}>Loading...</div>;
    return (
      <div style={{ padding: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: textColor }}>Admin Dashboard</h1>
        {adminStats && (
          <div>
            <p style={{ color: textSecondary }}>Stats: {JSON.stringify(adminStats.stats)}</p>
            <p style={{ color: textSecondary }}>Activity: {JSON.stringify(adminStats.activity)}</p>
            <p style={{ color: textSecondary }}>Chart: {JSON.stringify(adminStats.chart)}</p>
          </div>
        )}
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center', gap: '20px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '12px', backgroundColor: isDark ? '#1e3a8a' : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '32px', color: '#3b82f6' }}>school</span>
        </div>
        <div>
          <h3 style={{ fontWeight: '600', fontSize: '18px', color: textColor }}>Nenhum projeto ainda</h3>
          <p style={{ fontSize: '14px', color: textSecondary, marginTop: '4px', maxWidth: '280px' }}>
            Inicie a ideação com a Isabel para criar seu projeto de TCC.
          </p>
        </div>
        <button 
          onClick={() => onNavigate(AppTab.AILab)} 
          style={{ 
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '12px 24px', borderRadius: '12px', 
            backgroundColor: '#3b82f6', color: 'white', border: 'none', 
            fontWeight: '600', cursor: 'pointer'
          }}
        >
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px' }}>auto_awesome</span>
          Ir para Isabel
        </button>
      </div>
    );
  }

  const completed = project.outline?.filter(s => s.status === 'completed').length || 0;
  const total     = project.outline?.length || 0;
  const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

  const chartPoints = [[0,70],[60,40],[110,55],[160,20],[210,45],[270,30],[330,60],[390,35],[440,10]].map(p => p.join(',')).join(' ');

  const stats = [
    { label: 'Progresso', value: `${pct}%`, icon: 'trending_up', color: '#10b981' },
    { label: 'Seções Feitas', value: `${completed}/${total}`, icon: 'menu_book', color: '#3366ef' },
    { label: 'Estrutura', value: total > 0 ? 'Gerada' : 'Pendente', icon: 'account_tree', color: '#f59e0b' },
    { label: 'Próxima Meta', value: project.outline?.find(s => s.status !== 'completed')?.title?.split(' ')[0] || 'Concluído', icon: 'flag', color: '#06b6d4' },
  ];

  return (
    <div>
      <div style={{ backgroundColor: bgColor, borderRadius: '12px', border: `1px solid ${borderColor}`, padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <p style={{ fontSize: '12px', fontWeight: '600', color: textSecondary, textTransform: 'uppercase' }}>Momentum</p>
            <p style={{ fontSize: '14px', fontWeight: '600', color: textColor, marginTop: '2px' }}>Atividade da última sessão</p>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '999px', backgroundColor: isDark ? '#052e16' : '#ecfdf5', color: isDark ? '#4ade80' : '#059669', fontSize: '11px', fontWeight: '600' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
            Ativo
          </span>
        </div>
        <div style={{ height: '96px' }}>
          <svg viewBox="0 0 440 80" style={{ width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3366ef" stopOpacity="0.15"/>
                <stop offset="100%" stopColor="#3366ef" stopOpacity="0"/>
              </linearGradient>
            </defs>
            <path d={`M0 80 L${chartPoints} L440 80 Z`} fill="url(#cg2)" />
            <polyline fill="none" stroke="#3366ef" strokeWidth="2" points={chartPoints} />
          </svg>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {stats.map((s, i) => (
          <div key={i} style={{ backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`, padding: '16px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px', backgroundColor: s.color + '18' }}>
              <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px', color: s.color }}>{s.icon}</span>
            </div>
            <div>
              <p style={{ fontSize: '10px', fontWeight: '600', textTransform: 'uppercase', color: textSecondary }}>{s.label}</p>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: textColor, marginTop: '2px' }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`, padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '600', backgroundColor: isDark ? '#1e3a8a' : '#eff6ff', color: '#2563eb', marginBottom: '8px' }}>
              {project.area}
            </span>
            <h4 style={{ fontWeight: '600', color: textColor, lineHeight: '1.4' }}>{project.title}</h4>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600', marginBottom: '8px' }}>
            <span style={{ color: textSecondary }}>{completed} de {total} seções</span>
            <span style={{ color: '#2563eb' }}>{pct}%</span>
          </div>
          <div style={{ height: '8px', backgroundColor: isDark ? '#334155' : '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, borderRadius: '999px', background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
          </div>
        </div>

        <button
          onClick={() => onNavigate(AppTab.AILab)}
          style={{ 
            width: '100%', padding: '12px', borderRadius: '12px', 
            backgroundColor: '#3b82f6', color: 'white', border: 'none', 
            fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px' }}>edit_note</span>
          Continuar Redação
        </button>
      </div>
    </div>
  );
};

export default Dashboard;