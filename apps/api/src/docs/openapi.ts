export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'ResolveDesk API',
    version: '1.0.0',
    description: 'API REST para gerenciamento de chamados, usuários, SLA e auditoria.'
  },
  servers: [{ url: 'http://localhost:4000/api', description: 'Ambiente local' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    }
  },
  paths: {
    '/health': { get: { summary: 'Verifica a disponibilidade da API', responses: { '200': { description: 'API disponível' } } } },
    '/auth/login': { post: { summary: 'Autentica um usuário', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' } } } } } }, responses: { '200': { description: 'Token e usuário' }, '401': { description: 'Credenciais inválidas' } } } },
    '/auth/me': { get: { summary: 'Retorna o usuário autenticado', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Usuário atual' } } } },
    '/tickets': {
      get: { summary: 'Lista chamados com filtros e paginação', security: [{ bearerAuth: [] }], parameters: [{ in: 'query', name: 'page', schema: { type: 'integer' } }, { in: 'query', name: 'pageSize', schema: { type: 'integer' } }, { in: 'query', name: 'status', schema: { type: 'string' } }, { in: 'query', name: 'priority', schema: { type: 'string' } }, { in: 'query', name: 'search', schema: { type: 'string' } }], responses: { '200': { description: 'Lista paginada de chamados' } } },
      post: { summary: 'Abre um chamado', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Chamado criado' } } }
    },
    '/tickets/{id}': { get: { summary: 'Detalha um chamado', security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Detalhes do chamado' } } }, patch: { summary: 'Atualiza um chamado (equipe de suporte)', security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Chamado atualizado' } } } },
    '/tickets/{id}/comments': { post: { summary: 'Adiciona comentário ou nota interna', security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { '201': { description: 'Comentário criado' } } } },
    '/dashboard': { get: { summary: 'Retorna indicadores do dashboard', security: [{ bearerAuth: [] }], responses: { '200': { description: 'Indicadores' } } } }
  }
};
