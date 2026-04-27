import React, { useState } from 'react';
import { User as UserType } from '../types';
import { Loader2 } from 'lucide-react';
import api from '../services/api';

interface AuthProps { 
  onLogin: (user: UserType) => void; 
  lightMode?: boolean;
}

const Auth: React.FC<AuthProps> = ({ onLogin, lightMode = false }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', institution: '', course: '', studyArea: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const courses = [
    { value: 'informatica', label: 'Informática' },
    { value: 'administracao', label: 'Administração' },
    { value: 'direito', label: 'Direito' },
    { value: 'psicologia', label: 'Psicologia' },
    { value: 'educacao', label: 'Educação' },
    { value: 'engenharia', label: 'Engenharia' },
  ];

  const studyAreas: Record<string, { value: string; label: string }[]> = {
    informatica: [
      { value: 'programacao', label: 'Programação' },
      { value: 'redes', label: 'Redes de Computadores' },
      { value: 'seguranca', label: 'Segurança da Informação' },
      { value: 'ia', label: 'Inteligência Artificial' },
      { value: 'bases_dados', label: 'Bases de Dados' },
    ],
    administracao: [
      { value: 'gestao', label: 'Gestão' },
      { value: 'marketing', label: 'Marketing' },
      { value: 'financas', label: 'Finanças' },
      { value: 'rh', label: 'Recursos Humanos' },
    ],
    direito: [
      { value: 'civil', label: 'Direito Civil' },
      { value: 'penal', label: 'Direito Penal' },
      { value: 'constitucional', label: 'Direito Constitucional' },
      { value: 'trabalhista', label: 'Direito Trabalhista' },
    ],
    psicologia: [
      { value: 'clinica', label: 'Psicologia Clínica' },
      { value: 'educacional', label: 'Psicologia Educacional' },
      { value: 'organizacional', label: 'Psicologia Organizacional' },
    ],
    educacao: [
      { value: 'pedagogia', label: 'Pedagogia' },
      { value: 'ciencias', label: 'Ciências da Educação' },
      { value: 'matematica', label: 'Educação Matemática' },
    ],
    engenharia: [
      { value: 'civil', label: 'Engenharia Civil' },
      { value: 'eletrica', label: 'Engenharia Elétrica' },
      { value: 'mecanica', label: 'Engenharia Mecânica' },
      { value: 'informatica_eng', label: 'Engenharia Informática' },
    ],
  };

  const handleCourseChange = (course: string) => {
    setForm({ ...form, course, studyArea: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, institution: form.institution, course: form.course, studyArea: form.studyArea };

      const response = await api.post(endpoint, payload);
      const { user, accessToken, refreshToken } = response.data.data;

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Generate avatar if not provided
      const avatar = user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=3b82f6`;

      onLogin({
        ...user,
        avatar,
        institution: form.institution || 'Instituição Pública',
        course: form.course,
        studyArea: form.studyArea,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro de autenticação. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex ${lightMode ? 'bg-slate-50' : 'bg-slate-50 dark:bg-canvas-dark'}`}>
      {/* Left panel — decoration */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-600 flex-col justify-between p-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle at 20% 80%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-24">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-soft">
              <span className="msr filled text-white text-[24px]">school</span>
            </div>
            <span className="text-2xl font-black text-white tracking-tight">PIATCC</span>
          </div>
          <h2 className="text-5xl font-black text-white leading-[1.1] mb-6 tracking-tight">
            Sua jornada<br />académica<br />elevada.
          </h2>
          <p className="text-brand-100 text-lg leading-relaxed max-w-sm font-medium">
            Ferramentas inteligentes para estruturar, escrever e defender o seu TCC com excelência.
          </p>
        </div>

        <div className="relative z-10 space-y-5">
          {[
            { icon: 'auto_awesome', text: 'Temas gerados por IA' },
            { icon: 'account_tree', text: 'Sumários estruturados automaticamente' },
            { icon: 'format_quote', text: 'Normas ABNT em um clique' },
          ].map((f) => (
            <div key={f.icon} className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/10 group-hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all">
                <span className="msr filled text-white text-[18px]">{f.icon}</span>
              </div>
              <span className="text-base text-white/90 font-semibold">{f.text}</span>
            </div>
          ))}
        </div>

        {/* Decorative circle */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-brand-400/20 rounded-full blur-[100px]" />
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 dark:bg-canvas-dark">
        <div className="w-full max-w-md space-y-8 fade-up">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-2xl bg-brand-600 flex items-center justify-center shadow-soft">
              <span className="msr filled text-white text-[22px]">school</span>
            </div>
            <span className="text-2xl font-black text-slate-900 dark:text-white">Edu<span className="text-brand-600">Guide</span></span>
          </div>

          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
              {isLogin ? 'Introduza os seus dados para aceder ao portal.' : 'Junte-se a pesquisadores de elite.'}
            </p>
          </div>

          {/* Toggle */}
          <div className="flex p-1.5 bg-slate-200/50 dark:bg-panel-dark/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-ink-900">
            {['Entrar', 'Cadastrar'].map((label, i) => {
              const active = isLogin === (i === 0);
              return (
                <button
                  key={label}
                  onClick={() => setIsLogin(i === 0)}
                  className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${
                    active
                      ? 'bg-white dark:bg-panel-dark text-slate-900 dark:text-white shadow-soft border border-slate-100 dark:border-ink-800'
                      : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider ml-1">Nome completo</label>
                <input
                  type="text"
                  placeholder="Seu nome completo"
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-base"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider ml-1">E-mail académico</label>
              <input
                type="email"
                placeholder="seu@email.com"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-base"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider">Senha</label>
                {isLogin && <button type="button" className="text-xs font-bold text-brand-600 hover:text-brand-500">Esqueceu a senha?</button>}
              </div>
              <div className="relative group">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-base pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <span className="msr text-[20px]">{showPass ? 'visibility' : 'visibility_off'}</span>
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider ml-1">Instituição de Ensino</label>
                <input
                  type="text"
                  placeholder="Ex: Universidade Agostinho Neto"
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  className="input-base"
                />
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider ml-1">Curso</label>
                <select
                  value={form.course}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="input-base"
                >
                  <option value="">Selecione seu curso</option>
                  {courses.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            )}

            {!isLogin && form.course && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider ml-1">Área de Estudo</label>
                <select
                  value={form.studyArea}
                  onChange={(e) => setForm({ ...form, studyArea: e.target.value })}
                  className="input-base"
                >
                  <option value="">Selecione sua área</option>
                  {(studyAreas[form.course] || []).map(a => (
                    <option key={a.value} value={a.value}>{a.label}</option>
                  ))}
                </select>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-base shadow-soft-lg mt-4 disabled:opacity-50">
              {loading ? <Loader2 className="animate-spin mr-2" /> : null}
              {isLogin ? 'Entrar na plataforma' : 'Criar minha conta'}
              {!loading && <span className="msr text-[20px]">arrow_forward</span>}
            </button>
            {error && <p className="text-red-500 text-sm text-center font-semibold mt-2">{error}</p>}
          </form>

          <div className="relative flex items-center py-2">
            <div className="flex-1 border-t border-slate-200 dark:border-ink-900" />
            <span className="px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">ou aceder com</span>
            <div className="flex-1 border-t border-slate-200 dark:border-ink-900" />
          </div>

          <button className="btn-secondary w-full py-3.5 group">
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 grayscale group-hover:grayscale-0 transition-all" />
            <span className="font-bold">Conta Google</span>
          </button>

          <p className="text-center text-xs text-slate-500 dark:text-slate-500 font-medium pt-4">
            Ao continuar, você concorda com os nossos<br />
            <button className="text-slate-900 dark:text-slate-300 font-bold hover:underline">Termos de Serviço</button> e <button className="text-slate-900 dark:text-slate-300 font-bold hover:underline">Privacidade</button>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
