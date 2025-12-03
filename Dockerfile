FROM node:18-alpine

# Instala dependências para compilar better-sqlite3
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copia arquivos de dependências
COPY package*.json ./
COPY client/package*.json ./client/

# Instala dependências
RUN npm install
RUN cd client && npm install

# Copia o resto do código
COPY . .

# Build do frontend
RUN npm run build

# Cria pasta para dados persistentes
RUN mkdir -p /app/data

# Expõe a porta
EXPOSE 3001

# Variáveis de ambiente
ENV NODE_ENV=production
ENV PORT=3001

# Comando de início
CMD ["npm", "start"]
