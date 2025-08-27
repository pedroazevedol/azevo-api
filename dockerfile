# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

# Copia package.json e package-lock.json primeiro para usar cache do Docker
COPY package*.json ./

# Instala todas as dependências
RUN npm install

# Copia o restante do projeto
COPY . .

# Compila o projeto
RUN npm run build

# Stage 2: Production
FROM node:20-alpine
WORKDIR /app

# Copia apenas o build e arquivos essenciais
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist

# Define o ambiente como produção
ENV NODE_ENV=production

# Instala apenas dependências de produção
RUN npm install --production

# Expõe a porta que o NestJS vai rodar
EXPOSE 3000

# Comando padrão para iniciar a aplicação
CMD ["node", "dist/main.js"]
