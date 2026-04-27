import React, { useState, useEffect } from 'react';
import { User, TCCProject, AppTab } from '../types';
import Dashboard from './Dashboard';

interface ProfileProps {
  user: User;
  project: TCCProject | null;
  onNavigate: (tab: AppTab) => void;
  onUpdateUser: (user: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, project, onNavigate, onUpdateUser }) => {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const updateTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const bgColor = isDark ? '#0f172a' : '#f8fafc';
  const textColor = isDark ? '#f1f5f9' : '#1e293b';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? '#1e2535' : '#e2e8f0';
  const cardBg = isDark ? '#1e293b' : 'white';

  console.log('Profile received:', { user, project });
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [inst, setInst] = useState(user.institution);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const save = () => { onUpdateUser({ ...user, name, institution: inst }); setEditing(false); };

  const completed = project?.outline?.filter(s => s.status === 'completed').length || 0;
  const total = project?.outline?.length || 0;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div style={{ minHeight: '500px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor }}>Perfil</h1>
        <p style={{ fontSize: '14px', color: textSecondary, marginTop: '4px' }}>Gerencie sua conta e acompanhe seu progresso.</p>
      </div>

      <div style={{
        backgroundColor: cardBg,
        borderRadius: '16px',
        border: `1px solid ${borderColor}`,
        overflow: 'hidden',
        marginBottom: '24px'
      }}>

        <div style={{ height: '80px', background: 'linear-gradient(to right, #3b82f6, #60a5fa)' }} />
        <div style={{ padding: '0 24px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '-40px', marginBottom: '16px' }}>
            <div style={{ position: 'relative' }}>
              <img
                src={user.avatar}
                alt={user.name}
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '12px',
                  objectFit: 'cover',
                  border: `4px solid ${cardBg}`,
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <button 
                onClick={handleAvatarClick}
                style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '12px', color: 'white' }}>photo_camera</span>
              </button>
            </div>
          </div>

          {editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '280px', margin: '0 auto' }}>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: '12px',
                  border: `1px solid ${borderColor}`, fontSize: '14px', outline: 'none',
                  backgroundColor: isDark ? '#0f172a' : 'white', color: textColor
                }}
                placeholder="Nome"
              />
              <input
                value={inst}
                onChange={e => setInst(e.target.value)}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: '12px',
                  border: `1px solid ${borderColor}`, fontSize: '14px', outline: 'none',
                  backgroundColor: isDark ? '#0f172a' : 'white', color: textColor
                }}
                placeholder="Instituição"
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={save}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: '12px',
                    backgroundColor: '#3b82f6', color: 'white', border: 'none',
                    fontWeight: '600', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  Salvar
                </button>
                <button
                  onClick={() => setEditing(false)}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: '12px',
                    backgroundColor: isDark ? '#334155' : '#f1f5f9', color: textSecondary, border: 'none',
                    fontWeight: '600', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => setEditing(true)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '4px',
                  padding: '8px 16px', borderRadius: '12px',
                  backgroundColor: 'transparent', color: textSecondary, border: 'none',
                  fontWeight: '600', cursor: 'pointer', fontSize: '14px', marginBottom: '12px'
                }}
              >
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>edit</span>
                Editar
              </button>
              <h2 style={{ fontWeight: 'bold', fontSize: '18px', color: textColor, marginBottom: '4px' }}>{user.name}</h2>
              <p style={{ fontSize: '14px', color: textSecondary }}>{user.institution} · Pesquisador Académico</p>
              <p style={{ fontSize: '12px', color: isDark ? '#64748b' : '#94a3b8', marginTop: '4px' }}>{user.email}</p>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <div style={{
          backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`,
          padding: '16px', textAlign: 'center'
        }}>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: textColor }}>
            {String(completed).padStart(2, '0')}<span style={{ color: isDark ? '#334155' : '#cbd5e1' }}>/{String(total).padStart(2, '0')}</span>
          </p>
          <p style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', color: textSecondary, marginTop: '4px' }}>Seções</p>
        </div>
        <div style={{
          backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`,
          padding: '16px', textAlign: 'center'
        }}>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: textColor }}>{total > 0 ? 'Ativo' : 'N/A'}</p>
          <p style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', color: textSecondary, marginTop: '4px' }}>Status TCC</p>
        </div>
        <div style={{
          backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`,
          padding: '16px', textAlign: 'center'
        }}>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#3b82f6' }}>{pct}%</p>
          <p style={{ fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', color: textSecondary, marginTop: '4px' }}>Progresso</p>
        </div>
      </div>

      <div style={{
        backgroundColor: cardBg, borderRadius: '12px', border: `1px solid ${borderColor}`,
        padding: '20px'
      }}>
        <h3 style={{ fontWeight: '600', color: textColor, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: '#3b82f6' }}>assignment</span>
          Projeto Ativo
        </h3>
        <Dashboard user={user} project={project} onNavigate={onNavigate} />
      </div>
    </div>
  );
};


export default Profile;


