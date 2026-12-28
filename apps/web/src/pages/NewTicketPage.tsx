import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FilePlus2 } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Category, Priority } from '../types';
import { Alert, Button, Field, Input, PageTitle, Panel, Select, Textarea } from '../components/ui';

export function NewTicketPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState<Priority>('NORMAL');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { api.get('/categories').then((r) => { setCategories(r.data.items); if (r.data.items[0]) setCategoryId(r.data.items[0].id); }).catch(() => setError('Não foi possível carregar as categorias.')); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try { const response = await api.post('/tickets', { title, description, categoryId, priority }); navigate(`/tickets/${response.data.ticket.id}`); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  return <div><Link to="/tickets" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft size={16} /> Voltar para chamados</Link><PageTitle title="Abrir chamado" description="Descreva sua solicitação para que a equipe possa ajudar." />
    <div className="grid gap-5 xl:grid-cols-[1fr_320px]"><Panel><form className="space-y-5" onSubmit={submit}>{error && <Alert>{error}</Alert>}<Field label="Título da solicitação" hint="Resuma o problema em poucas palavras."><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Não consigo acessar o sistema financeiro" minLength={5} maxLength={120} required /></Field><Field label="Descrição" hint="Inclua detalhes, mensagens de erro e o que você já tentou fazer."><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descreva o problema ou a solicitação..." minLength={10} maxLength={5000} required /></Field><div className="grid gap-5 sm:grid-cols-2"><Field label="Categoria"><Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required><option value="">Selecione uma categoria</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Select></Field><Field label="Prioridade"><Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}><option value="LOW">Baixa</option><option value="NORMAL">Normal</option><option value="HIGH">Alta</option><option value="URGENT">Urgente</option></Select></Field></div><div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row"><Link to="/tickets" className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancelar</Link><Button type="submit" loading={loading} disabled={!categoryId}><FilePlus2 size={17} /> Registrar chamado</Button></div></form></Panel>
      <div className="space-y-4"><Panel><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FilePlus2 size={19} /></div><h3 className="font-bold text-ink">O que acontece depois?</h3><ol className="mt-4 space-y-4">{[{n:'01',t:'Registro',d:'Seu chamado recebe um código de acompanhamento.'},{n:'02',t:'Triagem',d:'A equipe analisa a categoria e a prioridade.'},{n:'03',t:'Atendimento',d:'Um técnico assume e atualiza o andamento.'},{n:'04',t:'Resolução',d:'Você acompanha a solução pelo histórico.'}].map((item) => <li key={item.n} className="flex gap-3"><span className="text-xs font-bold text-brand-600">{item.n}</span><div><p className="text-sm font-semibold text-slate-700">{item.t}</p><p className="mt-0.5 text-xs leading-relaxed text-muted">{item.d}</p></div></li>)}</ol></Panel><p className="px-1 text-xs leading-relaxed text-slate-400">A prioridade ajuda a equipe a organizar a fila de atendimento. Chamados urgentes devem ser utilizados apenas quando o impacto justificar.</p></div>
    </div></div>;
}
