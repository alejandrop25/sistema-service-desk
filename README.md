# ResolveDesk

Sistema Full Stack de gerenciamento de chamados e suporte técnico, desenvolvido como projeto de portfólio.

## Stack

- **Front-end:** React, TypeScript, Vite, Tailwind CSS, React Router, Recharts e Lucide.
- **Back-end:** Node.js, TypeScript, Express 5, Zod e JWT.
- **Banco de dados:** PostgreSQL + Prisma ORM.
- **Documentação:** Swagger / OpenAPI.
- **Infraestrutura:** Docker Compose.
- **Testes:** Vitest e Supertest.

## Funcionalidades incluídas

- Login com autenticação JWT e três perfis: administrador, técnico e solicitante.
- Dashboard com indicadores de chamados, SLA, distribuição por prioridade e atividade recente.
- Abertura, listagem, pesquisa, filtros e detalhamento de chamados.
- Atribuição de técnico, prioridade, categoria e atualização de status.
- Comentários públicos e notas internas para a equipe de suporte.
- Upload e download autenticado de anexos (imagens e PDFs).
- Prazos de primeira resposta e resolução calculados por política de SLA.
- Histórico de alterações e auditoria.
- Administração de usuários, categorias e políticas de SLA.
- Documentação interativa da API com Swagger.

> **Nota sobre SLA:** nesta primeira versão, os prazos são calculados em minutos corridos (24 horas), não em horário comercial. A regra fica centralizada no back-end para facilitar uma evolução futura.

## Requisitos

- Node.js 24 LTS ou superior.
- npm 10 ou superior.
- Docker Desktop (ou Docker Engine) para executar o PostgreSQL.

## Como executar localmente

1. Clone o repositório e entre na pasta:

   ```bash
   git clone <URL_DO_SEU_REPOSITORIO>
   cd ResolveDesk
   ```

2. Copie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

   No Windows PowerShell, use `Copy-Item .env.example .env`.

3. Instale as dependências na raiz:

   ```bash
   npm install
   ```

4. Suba o PostgreSQL:

   ```bash
   docker compose up -d db
   ```

5. Gere o Prisma Client e aplique a migration inicial:

   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   ```

6. Crie as contas e os dados de demonstração:

   ```bash
   npm run db:seed
   ```

7. Em outro terminal, inicie API e front-end:

   ```bash
   npm run dev
   ```

8. Acesse:

   - Front-end: http://localhost:5173
   - API: http://localhost:4000/api/health
   - Swagger: http://localhost:4000/api/docs

## Executar tudo com Docker

Com o `.env` configurado, também é possível subir banco, API e front-end em containers:

```bash
docker compose up --build -d
```

Acesse a aplicação em http://localhost:8080. Para acompanhar os logs, use `docker compose logs -f api`. Para encerrar, use `docker compose down`; os dados persistem nos volumes. Para apagar também os dados persistidos, use `docker compose down -v`.

## Contas de demonstração

As senhas abaixo são apenas para ambiente local. Altere-as antes de publicar ou hospedar o projeto.

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | `admin@resolvedesk.local` | `Admin123!` |
| Técnico | `tecnica@resolvedesk.local` | `Tech123!` |
| Solicitante | `joao@resolvedesk.local` | `User123!` |

Os dados são configuráveis pelas variáveis `SEED_*` do `.env`.

## Scripts úteis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia API e front-end simultaneamente |
| `npm run build` | Compila API e front-end |
| `npm test` | Executa os testes das aplicações |
| `npm run db:generate` | Gera o Prisma Client |
| `npm run db:migrate -- --name nome` | Cria/aplica migration em desenvolvimento |
| `npm run db:seed` | Insere dados de demonstração |
| `npm run db:studio` | Abre o Prisma Studio |

## Estrutura

```text
ResolveDesk/
├── apps/
│   ├── api/
│   │   ├── prisma/          # schema e seed
│   │   ├── src/             # rotas, serviços e middlewares
│   │   └── tests/
│   └── web/
│       ├── public/
│       └── src/             # páginas e componentes React
├── .env.example
├── docker-compose.yml
└── package.json
```

## Segurança e próximos passos

O projeto possui validação de entrada, hash de senhas com bcrypt, JWT, controle de acesso por perfil, Helmet, rate limit no login, limite de tamanho/tipo de anexos e autorização no download. Para produção, configure um segredo JWT forte, HTTPS, armazenamento de arquivos externo, backups do banco, política de retenção e monitoramento.

## Licença

Este projeto está disponibilizado para fins de estudo e portfólio. Adicione uma licença explícita caso deseje permitir reutilização por terceiros.
