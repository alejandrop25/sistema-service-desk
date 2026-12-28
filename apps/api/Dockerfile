FROM node:24-bookworm-slim
WORKDIR /workspace
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY apps/api/prisma ./apps/api/prisma
RUN npm install
RUN npm run db:generate --workspace @resolvedesk/api
COPY apps/api ./apps/api
RUN npm run build --workspace @resolvedesk/api
RUN mkdir -p /workspace/apps/api/uploads
ENV NODE_ENV=production
ENV UPLOAD_DIR=/workspace/apps/api/uploads
EXPOSE 4000
CMD ["sh", "-c", "npm run db:deploy --workspace @resolvedesk/api && npm run db:seed --workspace @resolvedesk/api && npm run start --workspace @resolvedesk/api"]
