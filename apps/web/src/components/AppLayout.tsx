import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Command, LayoutDashboard, LogOut, Menu, Settings2, ShieldCheck, Tag, Ticket, Users, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { roleLabels } from '../types';

const pageNames: Record<string, string> = {
  '/': 'Visão geral', '/tickets': 'Chamados', '/tickets/new': 'Novo chamado', '/users': 'Usuários', '/categories': 'Categorias', '/sla': 'Políticas de SLA'
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = user?.role === 'ADMIN';
  const links = [
    { to: '/', label: 'Visão geral', icon: LayoutDashboard, end: true },
    { to: '/tickets', label: 'Chamados', icon: Ticket },
    ...(isAdmin ? [
      { to: '/users', label: 'Usuários', icon: Users },
      { to: '/categories', label: 'Categorias', icon: Tag },
      { to: '/sla', label: 'Políticas de SLA', icon: Settings2 }
    ] : [])
  ];

  function handleLogout() { logout(); navigate('/login'); }
  const sidebar = <>
    <div className="flex h-20 items-center gap-3 px-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white shadow-lg shadow-blue-950/20"><Command size={21} /></div>
      <div><div className="text-lg font-bold tracking-tight text-white">Resolve<span className="text-blue-300">Desk</span></div><div className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Service management</div></div>
    </div>
    <div className="mx-5 mb-5 h-px bg-white/10" />
    <div className="px-5 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Workspace</div>
    <nav className="space-y-1 px-3">
      {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-white/12 text-white shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={18} className="shrink-0" /><span>{label}</span></NavLink>)}
    </nav>
    <div className="mt-auto p-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-blue-200"><ShieldCheck size={15} /> Ambiente de demonstração</div>
        <p className="text-xs leading-relaxed text-slate-400">Organize solicitações, acompanhe os prazos e mantenha o suporte em movimento.</p>
      </div>
      <button onClick={handleLogout} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"><LogOut size={18} /> Sair da conta</button>
    </div>
  </>;

  return <div className="min-h-screen bg-canvas">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-[#14213d] lg:flex">{sidebar}</aside>
    {mobileOpen && <div className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="flex h-full w-[280px] flex-col bg-[#14213d]" onClick={(event) => event.stopPropagation()}>{sidebar}</aside></div>}
    <div className="lg:pl-[260px]">
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Abrir menu">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button><div><p className="text-xs font-medium text-slate-400">Workspace / {pageNames[location.pathname] || 'Detalhes'}</p><p className="text-sm font-bold text-ink">{pageNames[location.pathname] || 'Detalhes do chamado'}</p></div></div>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold text-ink">{user?.name}</p><p className="text-xs text-muted">{user?.role ? roleLabels[user.role] : ''}</p></div><div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{user?.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><button onClick={handleLogout} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" title="Sair"><LogOut size={16} /></button></div>
      </header>
      <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9"><Outlet /></main>
      <footer className="px-8 pb-6 text-center text-xs text-slate-400">ResolveDesk · Plataforma de suporte técnico</footer>
    </div>
  </div>;
}
