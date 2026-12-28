import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, ArrowRight, Clock3, FilePlus2, Ticket as TicketIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import type { Ticket } from '../types';
import { Panel, LoadingState } from '../components/ui';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

interface DashboardData {
  counts: { total: number; open: number; inProgress: number; waitingUser: number; resolved: number; overdue: number; active: number };
  byPriority: { name: string; value: number }[];
  byStatus: { name: string; value: number }[];
  byCategory: { name: string; value: number }[];
  technicianPerformance: { name: string; open: number; resolved: number }[];
  recentTickets: Ticket[];
}
const chartColors = ['#e34d63', '#f39a42', '#3867e8', '#94a3b8', '#16a37a'];
const compactDate = (value: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(value));

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard').then((r) => setData(r.data)).catch(() => setError('Não foi possível carregar os indicadores.')); }, []);
  if (error) return <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  if (!data) return <LoadingState label="Carregando indicadores..." />;

  const stats = [
    { label: 'Total de chamados', value: data.counts.total, icon: TicketIcon, color: 'bg-blue-50 text-blue-700', note: 'Registrados no sistema' },
    { label: 'Em atendimento', value: data.counts.inProgress, icon: Activity, color: 'bg-violet-50 text-violet-700', note: 'Com a equipe técnica' },
    { label: 'Aguardando', value: data.counts.waitingUser, icon: Clock3, color: 'bg-amber-50 text-amber-700', note: 'Dependem de retorno' },
    { label: 'Fora do SLA', value: data.counts.overdue, icon: AlertTriangle, color: 'bg-rose-50 text-rose-700', note: 'Precisam de atenção' }
  ];

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-brand-600">Olá, {user?.name.split(' ')[0]} 👋</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">Visão geral</h1><p className="mt-1 text-sm text-muted">Acompanhe o panorama do suporte técnico.</p></div><Link to="/tickets/new" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"><FilePlus2 size={17} /> Abrir chamado</Link></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-muted">{stat.label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-ink">{stat.value}</p></div><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}><stat.icon size={20} /></div></div><p className="mt-3 text-xs text-slate-400">{stat.note}</p></div>)}</div>

    <div className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]"><Panel><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold text-ink">Chamados por status</h2><p className="mt-1 text-xs text-muted">Distribuição atual das solicitações</p></div><span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">{data.counts.total} no total</span></div><div className="h-[260px]">{data.byStatus.some((item) => item.value > 0) ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data.byStatus} margin={{ top: 8, right: 8, left: -22, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="name" tick={{ fontSize: 11, fill: '#8791a2' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8791a2' }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: '#f6f8fc' }} /><Bar dataKey="value" name="Chamados" fill="#3867e8" radius={[7, 7, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-muted">Ainda não há chamados cadastrados.</div>}</div></Panel>
      <Panel><div className="mb-4"><h2 className="font-bold text-ink">Por prioridade</h2><p className="mt-1 text-xs text-muted">Volume de solicitações por criticidade</p></div><div className="h-[190px]">{data.byPriority.some((item) => item.value > 0) ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.byPriority} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={4}>{data.byPriority.map((item, index) => <Cell key={item.name} fill={chartColors[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-muted">Sem dados.</div>}</div><div className="grid grid-cols-2 gap-2">{data.byPriority.map((item, index) => <div key={item.name} className="flex items-center gap-2 text-xs text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ background: chartColors[index] }} />{item.name === 'URGENT' ? 'Urgente' : item.name === 'HIGH' ? 'Alta' : item.name === 'NORMAL' ? 'Normal' : 'Baixa'} <strong className="ml-auto text-ink">{item.value}</strong></div>)}</div></Panel></div>

    <Panel className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-ink">Chamados recentes</h2><p className="mt-1 text-xs text-muted">Últimas solicitações registradas</p></div><Link to="/tickets" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">Ver todos <ArrowRight size={14} /></Link></div>{data.recentTickets.length ? <div className="overflow-x-auto"><table className="min-w-[760px] w-full text-left text-sm"><thead className="bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-3 font-semibold">Chamado</th><th className="px-4 py-3 font-semibold">Solicitante</th><th className="px-4 py-3 font-semibold">Prioridade</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">SLA</th><th className="px-5 py-3 font-semibold">Abertura</th></tr></thead><tbody className="divide-y divide-slate-100">{data.recentTickets.map((ticket) => <tr key={ticket.id} className="transition hover:bg-slate-50/70"><td className="px-5 py-4"><Link to={`/tickets/${ticket.id}`} className="font-semibold text-ink hover:text-brand-600">{ticket.title}</Link><p className="mt-1 text-xs text-slate-400">{ticket.code} · {ticket.category.name}</p></td><td className="px-4 py-4 text-slate-600">{ticket.requester.name}</td><td className="px-4 py-4"><PriorityBadge priority={ticket.priority} /></td><td className="px-4 py-4"><StatusBadge status={ticket.status} /></td><td className="px-4 py-4"><SlaBadge state={ticket.slaState} /></td><td className="px-5 py-4 text-xs text-slate-500">{compactDate(ticket.createdAt)}</td></tr>)}</tbody></table></div> : <div className="px-5 py-12 text-center text-sm text-muted">Nenhum chamado encontrado.</div>}</Panel>
    {user?.role !== 'REQUESTER' && data.technicianPerformance.length > 0 && <Panel><div className="mb-4"><h2 className="font-bold text-ink">Desempenho da equipe</h2><p className="mt-1 text-xs text-muted">Chamados ativos e resolvidos por técnico</p></div><div className="space-y-4">{data.technicianPerformance.map((item) => <div key={item.name}><div className="mb-2 flex justify-between text-sm"><span className="font-medium text-slate-700">{item.name}</span><span className="text-xs text-muted">{item.open} ativos · {item.resolved} resolvidos</span></div><div className="flex h-2 overflow-hidden rounded-full bg-slate-100"><div className="bg-brand-500" style={{ width: `${Math.min(100, item.open * 12)}%` }} /><div className="bg-emerald-500" style={{ width: `${Math.min(100, item.resolved * 12)}%` }} /></div></div>)}</div></Panel>}
  </div>;
}
