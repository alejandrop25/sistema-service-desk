import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, Check, Clock3, Download, FileText, MessageCircle, Paperclip, Send, UserRound, UserRoundCog } from 'lucide-react';
import { api, downloadAttachment, getErrorMessage } from '../lib/api';
import type { Category, Priority, Ticket, TicketAttachment, TicketComment, TicketEvent, TicketStatus, User } from '../types';
import { roleLabels } from '../types';
import { Alert, Button, Field, LoadingState, Panel, Select, Textarea } from '../components/ui';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';

interface DetailData { ticket: Ticket; comments: TicketComment[]; events: TicketEvent[]; attachments: TicketAttachment[]; }
const formatDate = (value: string) => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const statusAction: Record<string, string> = { CHAMADO_CRIADO: 'Chamado criado', NOTA_INTERNA_ADICIONADA: 'Nota interna adicionada', COMENTARIO_ADICIONADO: 'Comentário adicionado', ANEXO_ADICIONADO: 'Anexo adicionado' };

export function TicketDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const isStaff = user?.role === 'ADMIN' || user?.role === 'TECHNICIAN';
  const [data, setData] = useState<DetailData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    const response = await api.get(`/tickets/${id}`);
    setData(response.data);
  }, [id]);
  useEffect(() => { void load().catch((err) => setError(getErrorMessage(err, 'Não foi possível carregar o chamado.'))); }, [load]);
  useEffect(() => {
    if (!isStaff) return;
    Promise.all([api.get('/categories'), api.get('/tickets/assignees')]).then(([cats, users]) => { setCategories(cats.data.items); setTechnicians(users.data.items); }).catch(() => undefined);
  }, [isStaff]);

  async function update(values: Record<string, unknown>) {
    if (!data) return;
    setSaving(true); setError('');
    try { await api.patch(`/tickets/${id}`, values); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  }
  async function submitComment(event: FormEvent) {
    event.preventDefault(); if (!comment.trim()) return;
    setSaving(true); setError('');
    try { await api.post(`/tickets/${id}/comments`, { body: comment, isInternal }); setComment(''); setIsInternal(false); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  }
  async function uploadFile(event: FormEvent) {
    event.preventDefault(); if (!file) return;
    const form = new FormData(); form.append('file', file);
    setSaving(true); setError('');
    try { await api.post(`/attachments/tickets/${id}/attachments`, form, { headers: { 'Content-Type': 'multipart/form-data' } }); setFile(null); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  }

  if (error && !data) return <Alert>{error}</Alert>;
  if (!data) return <LoadingState label="Carregando chamado..." />;
  const { ticket } = data;

  return <div><Link to="/tickets" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft size={16} /> Voltar para chamados</Link>
    <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-start"><div><div className="mb-2 flex flex-wrap items-center gap-2"><span className="text-xs font-bold tracking-wide text-brand-600">{ticket.code}</span><StatusBadge status={ticket.status} /><PriorityBadge priority={ticket.priority} /><SlaBadge state={ticket.slaState} /></div><h1 className="text-2xl font-bold tracking-tight text-ink">{ticket.title}</h1><p className="mt-2 text-sm text-muted">Aberto por {ticket.requester.name} · {formatDate(ticket.createdAt)}</p></div>{isStaff && <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => update({ status: 'IN_PROGRESS', assigneeId: user?.id })} loading={saving}>Assumir chamado</Button><Button onClick={() => update({ status: 'RESOLVED' })} loading={saving}><Check size={16} /> Resolver</Button></div>}</div>
    {error && <div className="mb-5"><Alert>{error}</Alert></div>}
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_340px]"><div className="space-y-5"><Panel><div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-ink">Descrição da solicitação</h2><span className="text-xs text-slate-400">{ticket.category.name}</span></div><p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{ticket.description}</p></Panel>
      <Panel><div className="mb-5 flex items-center gap-2"><MessageCircle className="text-brand-600" size={18} /><h2 className="font-bold text-ink">Conversa</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{data.comments.length}</span></div><div className="space-y-4">{data.comments.length ? data.comments.map((item) => <div key={item.id} className={`rounded-xl p-4 ${item.isInternal ? 'border border-amber-200 bg-amber-50/60' : 'bg-slate-50'}`}><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-brand-700">{item.author.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</div><div><p className="text-sm font-semibold text-slate-700">{item.author.name}{item.isInternal && <span className="ml-2 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">Nota interna</span>}</p><p className="text-[11px] text-slate-400">{roleLabels[item.author.role]} · {formatDate(item.createdAt)}</p></div></div></div><p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{item.body}</p></div>) : <p className="py-6 text-center text-sm text-slate-400">Nenhuma mensagem neste chamado.</p>}</div><form className="mt-5 border-t border-slate-100 pt-5" onSubmit={submitComment}><Field label="Adicionar comentário"><Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Escreva uma mensagem..." maxLength={3000} required /></Field>{isStaff && <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-600"><input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" /> Adicionar como nota interna (visível somente para a equipe)</label>}<div className="mt-3 flex justify-end"><Button type="submit" loading={saving} disabled={!comment.trim()}><Send size={15} /> Enviar comentário</Button></div></form></Panel>
      <Panel><div className="mb-4 flex items-center gap-2"><Paperclip className="text-brand-600" size={18} /><h2 className="font-bold text-ink">Anexos</h2></div><div className="space-y-2">{data.attachments.length ? data.attachments.map((attachment) => <div key={attachment.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"><div className="flex min-w-0 items-center gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><FileText size={17} /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-700">{attachment.originalName}</p><p className="text-xs text-slate-400">{(attachment.size / 1024).toFixed(0)} KB · {attachment.uploadedBy.name}</p></div></div><button onClick={() => void downloadAttachment(attachment.id, attachment.originalName)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600" title="Baixar"><Download size={17} /></button></div>) : <p className="text-sm text-slate-400">Nenhum anexo adicionado.</p>}</div><form onSubmit={uploadFile} className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row"><input type="file" accept="image/png,image/jpeg,image/webp,application/pdf,text/plain" onChange={(e) => setFile(e.target.files?.[0] || null)} className="min-w-0 flex-1 text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-700" /><Button type="submit" variant="secondary" loading={saving} disabled={!file}>Enviar anexo</Button></form><p className="mt-2 text-[11px] text-slate-400">Formatos aceitos: JPG, PNG, WEBP, PDF e TXT. Limite: 10 MB.</p></Panel>
    </div>
    <div className="space-y-5"><Panel><h2 className="mb-4 font-bold text-ink">Detalhes do chamado</h2><div className="space-y-4"><div className="flex items-start gap-3"><UserRound size={17} className="mt-0.5 text-slate-400" /><div><p className="text-xs text-slate-400">Solicitante</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{ticket.requester.name}</p><p className="text-xs text-slate-400">{ticket.requester.email}</p></div></div><div className="flex items-start gap-3"><UserRoundCog size={17} className="mt-0.5 text-slate-400" /><div><p className="text-xs text-slate-400">Responsável</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{ticket.assignee?.name || 'Não atribuído'}</p></div></div><div className="flex items-start gap-3"><CalendarClock size={17} className="mt-0.5 text-slate-400" /><div><p className="text-xs text-slate-400">Prazo de primeira resposta</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{formatDate(ticket.firstResponseDueAt)}</p></div></div><div className="flex items-start gap-3"><CalendarClock size={17} className="mt-0.5 text-slate-400" /><div><p className="text-xs text-slate-400">Prazo de resolução</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{formatDate(ticket.resolutionDueAt)}</p></div></div><div className="flex items-start gap-3"><Clock3 size={17} className="mt-0.5 text-slate-400" /><div><p className="text-xs text-slate-400">Última atualização</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{formatDate(ticket.updatedAt)}</p></div></div></div></Panel>
      {isStaff && <Panel><h2 className="mb-4 font-bold text-ink">Gerenciar chamado</h2><div className="space-y-4"><Field label="Status"><Select value={ticket.status} onChange={(e) => void update({ status: e.target.value as TicketStatus })}><option value="OPEN">Aberto</option><option value="IN_PROGRESS">Em andamento</option><option value="WAITING_USER">Aguardando usuário</option><option value="RESOLVED">Resolvido</option><option value="CLOSED">Fechado</option></Select></Field><Field label="Prioridade"><Select value={ticket.priority} onChange={(e) => void update({ priority: e.target.value as Priority })}><option value="LOW">Baixa</option><option value="NORMAL">Normal</option><option value="HIGH">Alta</option><option value="URGENT">Urgente</option></Select></Field><Field label="Categoria"><Select value={ticket.categoryId} onChange={(e) => void update({ categoryId: e.target.value })}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Select></Field><Field label="Atribuir técnico"><Select value={ticket.assigneeId || ''} onChange={(e) => void update({ assigneeId: e.target.value || null })}><option value="">Sem responsável</option>{technicians.map((tech) => <option key={tech.id} value={tech.id}>{tech.name} ({tech.role === 'ADMIN' ? 'Admin' : 'Técnico'})</option>)}</Select></Field></div></Panel>}
      <Panel><h2 className="mb-4 font-bold text-ink">Histórico</h2><div className="space-y-4">{data.events.slice(0, 10).map((event) => <div key={event.id} className="relative border-l border-slate-200 pl-4"><span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-brand-400 ring-4 ring-white" /><p className="text-xs font-semibold text-slate-700">{statusAction[event.action] || event.action.replaceAll('_', ' ').replace('CAMPO ATUALIZADO:', 'Campo atualizado: ').toLowerCase()}</p>{event.newValue && <p className="mt-0.5 text-[11px] text-slate-400">{event.oldValue ? `${event.oldValue} → ` : ''}{event.newValue}</p>}<p className="mt-1 text-[11px] text-slate-400">{event.user.name} · {formatDate(event.createdAt)}</p></div>)}</div></Panel>
    </div></div>
  </div>;
}
