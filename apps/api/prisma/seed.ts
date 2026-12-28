import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { PrismaClient, Priority, Role, TicketStatus } from '@prisma/client';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
dotenv.config({ path: path.join(repositoryRoot, '.env') });

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!';
  const techPassword = process.env.SEED_TECH_PASSWORD || 'Tech123!';
  const requesterPassword = process.env.SEED_REQUESTER_PASSWORD || 'User123!';

  const [adminHash, techHash, requesterHash] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(techPassword, 12),
    bcrypt.hash(requesterPassword, 12)
  ]);

  const admin = await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL || 'admin@resolvedesk.local' },
    update: { name: process.env.SEED_ADMIN_NAME || 'Administrador ResolveDesk', role: Role.ADMIN, isActive: true },
    create: {
      name: process.env.SEED_ADMIN_NAME || 'Administrador ResolveDesk',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@resolvedesk.local',
      passwordHash: adminHash,
      role: Role.ADMIN
    }
  });

  const technician = await prisma.user.upsert({
    where: { email: process.env.SEED_TECH_EMAIL || 'tecnica@resolvedesk.local' },
    update: { name: process.env.SEED_TECH_NAME || 'Marina Técnica', role: Role.TECHNICIAN, isActive: true },
    create: {
      name: process.env.SEED_TECH_NAME || 'Marina Técnica',
      email: process.env.SEED_TECH_EMAIL || 'tecnica@resolvedesk.local',
      passwordHash: techHash,
      role: Role.TECHNICIAN
    }
  });

  const requester = await prisma.user.upsert({
    where: { email: process.env.SEED_REQUESTER_EMAIL || 'joao@resolvedesk.local' },
    update: { name: process.env.SEED_REQUESTER_NAME || 'João Solicitante', role: Role.REQUESTER, isActive: true },
    create: {
      name: process.env.SEED_REQUESTER_NAME || 'João Solicitante',
      email: process.env.SEED_REQUESTER_EMAIL || 'joao@resolvedesk.local',
      passwordHash: requesterHash,
      role: Role.REQUESTER
    }
  });

  const categoriesData = [
    { name: 'Hardware', description: 'Computadores, periféricos e equipamentos.' },
    { name: 'Software', description: 'Sistemas, aplicativos e instalação de programas.' },
    { name: 'Acesso e permissões', description: 'Contas, senhas e permissões de acesso.' },
    { name: 'Rede e internet', description: 'Conectividade, Wi-Fi e infraestrutura de rede.' },
    { name: 'Outros', description: 'Solicitações gerais de suporte.' }
  ];

  const categories = [] as Array<{ id: string; name: string }>;
  for (const item of categoriesData) {
    categories.push(await prisma.category.upsert({
      where: { name: item.name },
      update: { description: item.description, isActive: true },
      create: item
    }));
  }

  const policies = [
    { priority: Priority.LOW, firstResponseMinutes: 480, resolutionMinutes: 2880 },
    { priority: Priority.NORMAL, firstResponseMinutes: 240, resolutionMinutes: 1440 },
    { priority: Priority.HIGH, firstResponseMinutes: 60, resolutionMinutes: 480 },
    { priority: Priority.URGENT, firstResponseMinutes: 15, resolutionMinutes: 120 }
  ];
  for (const policy of policies) {
    await prisma.slaPolicy.upsert({ where: { priority: policy.priority }, update: policy, create: policy });
  }

  const existingTickets = await prisma.ticket.count();
  if (existingTickets === 0) {
    const examples = [
      { code: 'RD-10001', title: 'Notebook não liga', description: 'O notebook não apresenta sinal de energia desde o início da manhã.', status: TicketStatus.OPEN, priority: Priority.HIGH, category: categories[0] },
      { code: 'RD-10002', title: 'Solicitação de acesso ao ERP', description: 'Preciso de acesso ao módulo financeiro do ERP.', status: TicketStatus.IN_PROGRESS, priority: Priority.NORMAL, category: categories[2] },
      { code: 'RD-10003', title: 'Instalação de ferramenta de videoconferência', description: 'Solicito a instalação e configuração da ferramenta de reuniões.', status: TicketStatus.WAITING_USER, priority: Priority.LOW, category: categories[1] },
      { code: 'RD-10004', title: 'Instabilidade na conexão Wi-Fi', description: 'A conexão apresenta quedas frequentes na sala de reuniões.', status: TicketStatus.RESOLVED, priority: Priority.URGENT, category: categories[3] },
      { code: 'RD-10005', title: 'Configuração de impressora', description: 'A impressora do setor não aparece na lista de dispositivos.', status: TicketStatus.OPEN, priority: Priority.NORMAL, category: categories[0] }
    ];

    for (const [index, item] of examples.entries()) {
      const createdAt = new Date(Date.now() - (index + 1) * 3 * 60 * 60 * 1000);
      const policy = policies.find((p) => p.priority === item.priority)!;
      const ticket = await prisma.ticket.create({
        data: {
          code: item.code,
          title: item.title,
          description: item.description,
          status: item.status,
          priority: item.priority,
          categoryId: item.category.id,
          requesterId: requester.id,
          assigneeId: index === 0 || index === 1 || index === 3 ? technician.id : null,
          createdAt,
          firstResponseDueAt: new Date(createdAt.getTime() + policy.firstResponseMinutes * 60_000),
          resolutionDueAt: new Date(createdAt.getTime() + policy.resolutionMinutes * 60_000),
          firstResponseAt: index === 1 || index === 3 ? new Date(createdAt.getTime() + 20 * 60_000) : null,
          resolvedAt: item.status === TicketStatus.RESOLVED ? new Date(createdAt.getTime() + 90 * 60_000) : null
        }
      });
      await prisma.ticketEvent.create({
        data: { action: 'CHAMADO_CRIADO', newValue: item.status, ticketId: ticket.id, userId: requester.id, createdAt }
      });
    }
  }

  console.log('Seed concluído.');
  console.log(`Administrador: ${admin.email}`);
  console.log(`Técnico: ${technician.email}`);
  console.log(`Solicitante: ${requester.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());
