import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter, MessageSquare, Paperclip } from 'lucide-react';
import { api } from '../lib/api';
import type { Ticket } from '../types';
import { Panel, PageTitle, Input, Select, LoadingState, EmptyState } from '../components/ui';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

export function TicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function load() {
    setLoading(true);
    try {
      const response = await api.get('/tickets', { params: { page, pageSize: 10, search: search || undefined, status: status || undefined, priority: priority || undefined } });
      setTickets(response.data.items); setTotalPages(Math.max(1, response.data.pagination.totalPages));
    } finally { setLoading(false); }
  }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 250); return () => window.clearTimeout(timer); }, [page, status, priority, search]);

  return <div><PageTitle title="Chamados" description={user?.role === 'REQUESTER' ? 'Acompanhe suas solicitações de suporte.' : 'Gerencie e acompanhe todas as solicitações de suporte.'} action={<Link to="/tickets/new" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"><Plus size={17} /> Novo chamado</Link>} />
    <Panel className="mb-5 p-4"><div className="grid gap-3 md:grid-cols-[1fr_190px_190px_auto]"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><Input className="pl-10" placeholder="Buscar por código ou título..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div><Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">Todos os status</option><option value="OPEN">Aberto</option><option value="IN_PROGRESS">Em andamento</option><option value="WAITING_USER">Aguardando usuário</option><option value="RESOLVED">Resolvido</option><option value="CLOSED">Fechado</option></Select><Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}><option value="">Todas as prioridades</option><option value="LOW">Baixa</option><option value="NORMAL">Normal</option><option value="HIGH">Alta</option><option value="URGENT">Urgente</option></Select><button onClick={() => { setSearch(''); setStatus(''); setPriority(''); setPage(1); }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Filter size={16} /> Limpar</button></div></Panel>
    {loading ? <LoadingState label="Buscando chamados..." /> : tickets.length === 0 ? <EmptyState title="Nenhum chamado encontrado" description="Ajuste os filtros ou abra um novo chamado para começar." /> : <Panel className="overflow-hidden p-0"><div className="overflow-x-auto"><table className="min-w-[850px] w-full text-left text-sm"><thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-4 font-semibold">Solicitação</th><th className="px-4 py-4 font-semibold">Solicitante</th><th className="px-4 py-4 font-semibold">Responsável</th><th className="px-4 py-4 font-semibold">Prioridade</th><th className="px-4 py-4 font-semibold">Status</th><th className="px-4 py-4 font-semibold">SLA</th><th className="px-5 py-4 font-semibold">Abertura</th></tr></thead><tbody className="divide-y divide-slate-100">{tickets.map((ticket) => <tr key={ticket.id} className="transition hover:bg-slate-50/70"><td className="px-5 py-4"><Link to={`/tickets/${ticket.id}`} className="font-semibold text-ink hover:text-brand-600">{ticket.title}</Link><div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><span>{ticket.code}</span><span>·</span><span>{ticket.category.name}</span><span>·</span><span className="inline-flex items-center gap-1"><MessageSquare size={12} />{ticket._count?.comments ?? 0}</span><span className="inline-flex items-center gap-1"><Paperclip size={12} />{ticket._count?.attachments ?? 0}</span></div></td><td className="px-4 py-4 text-slate-600">{ticket.requester.name}</td><td className="px-4 py-4 text-slate-600">{ticket.assignee?.name || <span className="text-slate-400">Não atribuído</span>}</td><td className="px-4 py-4"><PriorityBadge priority={ticket.priority} /></td><td className="px-4 py-4"><StatusBadge status={ticket.status} /></td><td className="px-4 py-4"><SlaBadge state={ticket.slaState} /></td><td className="px-5 py-4 text-xs text-slate-500">{new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: '2-digit' }).format(new Date(ticket.createdAt))}</td></tr>)}</tbody></table></div><div className="flex items-center justify-between border-t border-slate-100 px-5 py-4"><p className="text-xs text-slate-500">Página {page} de {totalPages}</p><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((v) => v - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40">Anterior</button><button disabled={page >= totalPages} onClick={() => setPage((v) => v + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40">Próxima</button></div></div></Panel>}
  </div>;
}
