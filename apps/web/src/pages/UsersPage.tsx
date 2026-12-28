import { useEffect, useState, type FormEvent } from 'react';
import { UserPlus, Users, UserX } from 'lucide-react';
import { api, getErrorMessage } from '../lib/api';
import type { Role, User } from '../types';
import { roleLabels } from '../types';
import { Alert, Button, Field, Input, PageTitle, Panel, Select, LoadingState } from '../components/ui';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('User123!'); const [role, setRole] = useState<Role>('REQUESTER');
  const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  async function load() { setLoading(true); try { setUsers((await api.get('/users')).data.items); } finally { setLoading(false); } }
  useEffect(() => { void load().catch(() => setError('Não foi possível carregar os usuários.')); }, []);
  async function create(event: FormEvent) { event.preventDefault(); setSaving(true); setError(''); try { await api.post('/users', { name, email, password, role }); setName(''); setEmail(''); setPassword('User123!'); setRole('REQUESTER'); setShowForm(false); await load(); } catch (err) { setError(getErrorMessage(err)); } finally { setSaving(false); } }
  async function toggle(user: User) { setError(''); try { await api.patch(`/users/${user.id}`, { isActive: !user.isActive }); await load(); } catch (err) { setError(getErrorMessage(err)); } }

  return <div><PageTitle title="Usuários" description="Gerencie os acessos e os perfis da plataforma." action={<Button onClick={() => setShowForm(!showForm)}><UserPlus size={17} /> Novo usuário</Button>} />{error && <div className="mb-4"><Alert>{error}</Alert></div>}
    {showForm && <Panel className="mb-5"><h2 className="mb-4 font-bold text-ink">Cadastrar usuário</h2><form onSubmit={create} className="grid gap-4 md:grid-cols-2"><Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} /></Field><Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field><Field label="Senha inicial"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></Field><Field label="Perfil"><Select value={role} onChange={(e) => setRole(e.target.value as Role)}><option value="REQUESTER">Solicitante</option><option value="TECHNICIAN">Técnico</option><option value="ADMIN">Administrador</option></Select></Field><div className="flex justify-end gap-2 md:col-span-2"><Button variant="secondary" type="button" onClick={() => setShowForm(false)}>Cancelar</Button><Button type="submit" loading={saving}>Cadastrar usuário</Button></div></form></Panel>}
    {loading ? <LoadingState /> : <Panel className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-ink">Pessoas cadastradas</h2><p className="mt-1 text-xs text-muted">{users.length} usuários no sistema</p></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Users size={19} /></div></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-3">Usuário</th><th className="px-4 py-3">Perfil</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Ação</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map((user) => <tr key={user.id}><td className="px-5 py-4"><p className="font-semibold text-slate-700">{user.name}</p><p className="text-xs text-slate-400">{user.email}</p></td><td className="px-4 py-4 text-slate-600">{roleLabels[user.role]}</td><td className="px-4 py-4"><span className={`badge ${user.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-500 ring-slate-200'}`}>{user.isActive ? 'Ativo' : 'Inativo'}</span></td><td className="px-5 py-4 text-right"><button onClick={() => void toggle(user)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${user.isActive ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-700 hover:bg-emerald-50'}`}>{user.isActive ? <><UserX size={14} /> Desativar</> : 'Reativar'}</button></td></tr>)}</tbody></table></div></Panel>}
  </div>;
}
