import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Command, Headphones, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Field, Input } from '../components/ui';
import { getErrorMessage } from '../lib/api';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@resolvedesk.local');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try { await login(email, password); navigate('/'); }
    catch (err) { setError(getErrorMessage(err, 'Não foi possível entrar.')); }
    finally { setLoading(false); }
  }

  return <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
    <div className="relative hidden overflow-hidden bg-[#14213d] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
      <div className="absolute -right-36 -top-28 h-[520px] w-[520px] rounded-full border border-white/10" /><div className="absolute -right-20 -top-12 h-[390px] w-[390px] rounded-full border border-white/10" /><div className="absolute -bottom-44 -left-20 h-[460px] w-[460px] rounded-full bg-brand-600/20 blur-3xl" />
      <div className="relative flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500"><Command size={22} /></div><span className="text-xl font-bold">Resolve<span className="text-blue-300">Desk</span></span></div>
      <div className="relative max-w-xl"><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-blue-200/10 px-3 py-1.5 text-xs font-semibold text-blue-100"><Sparkles size={14} /> Atendimento mais organizado</div><h1 className="text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">O suporte que mantém tudo <span className="text-blue-300">em movimento.</span></h1><p className="mt-6 max-w-lg text-base leading-7 text-slate-300">Centralize solicitações, acompanhe chamados e dê visibilidade ao trabalho da equipe de TI.</p><div className="mt-10 grid grid-cols-2 gap-4"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><Headphones className="mb-3 text-blue-300" size={22} /><p className="font-semibold">Suporte centralizado</p><p className="mt-1 text-xs text-slate-400">Solicitações em um só lugar.</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><ShieldCheck className="mb-3 text-blue-300" size={22} /><p className="font-semibold">Visibilidade e controle</p><p className="mt-1 text-xs text-slate-400">Prioridades, responsáveis e SLA.</p></div></div></div>
      <p className="relative text-xs text-slate-500">ResolveDesk · Service Desk Platform</p>
    </div>
    <div className="flex items-center justify-center px-6 py-12 sm:px-12"><div className="w-full max-w-[420px]">
      <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white"><Command size={20} /></div><span className="text-xl font-bold text-ink">ResolveDesk</span></div>
      <div className="mb-8"><p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-brand-600">Bem-vindo de volta</p><h2 className="text-3xl font-bold tracking-tight text-ink">Acesse sua conta</h2><p className="mt-2 text-sm text-muted">Entre para gerenciar seus chamados e solicitações.</p></div>
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <Field label="E-mail"><div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="pl-10" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required /></div></Field>
        <Field label="Senha"><div className="relative"><LockKeyhole size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="pl-10" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" required /></div></Field>
        <Button className="w-full justify-between py-3" loading={loading} type="submit">Entrar no ResolveDesk <ArrowRight size={17} /></Button>
      </form>
      <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/70 p-4"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-blue-800">Acesso de demonstração</p><p className="text-xs leading-6 text-blue-900">Administrador: <strong>admin@resolvedesk.local</strong><br />Senha: <strong>Admin123!</strong></p><p className="mt-2 text-[11px] text-blue-700">Também existem contas de técnico e solicitante. Consulte o README.</p></div>
      <p className="mt-8 text-center text-xs text-slate-400">Ao continuar, você acessará o ambiente de demonstração do ResolveDesk.</p>
    </div></div>
  </div>;
}
