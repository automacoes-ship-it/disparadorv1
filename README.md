# WhatsApp Disparo - Sistema de Envio em Massa

Sistema completo para disparo de mensagens em massa via WhatsApp usando a API Uazapi.

## 🚀 Funcionalidades

- ✅ Upload de planilhas (CSV, XLSX, XLS)
- ✅ Banco de dados persistente (SQLite)
- ✅ Histórico de envios salvo permanentemente
- ✅ Status de cada contato (Pendente, Enviado, Falhou)
- ✅ Personalização de mensagem com {nome}
- ✅ Controle de delay entre envios
- ✅ Pausar/Retomar/Cancelar envios
- ✅ Filtro por status
- ✅ Resetar status para reenvio
- ✅ Logs em tempo real

---

## 📋 Pré-requisitos

- Node.js 18+ instalado
- NPM ou Yarn

---

## 🖥️ Instalação no Mac (Desenvolvimento)

### 1. Extraia o projeto e acesse a pasta

```bash
cd whatsapp-disparo
```

### 2. Instale as dependências

```bash
# Instala dependências do servidor
npm install

# Instala dependências do cliente
cd client && npm install && cd ..
```

### 3. Rode em modo desenvolvimento

```bash
npm run dev
```

Isso vai iniciar:
- **Servidor**: http://localhost:3001
- **Cliente**: http://localhost:5173

### 4. Acesse no navegador

Abra http://localhost:5173

---

## ☁️ Deploy no Servidor (Produção)

### Opção 1: Servidor Linux (Ubuntu/Debian)

#### 1. Instale o Node.js 18+

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. Instale dependências de build (para SQLite)

```bash
sudo apt-get install -y build-essential python3
```

#### 3. Clone ou envie o projeto para o servidor

```bash
# Via SCP do seu Mac:
scp -r whatsapp-disparo usuario@seu-servidor:/home/usuario/

# Ou via Git se tiver em um repositório
```

#### 4. Instale as dependências

```bash
cd whatsapp-disparo
npm install
cd client && npm install && cd ..
```

#### 5. Faça o build do frontend

```bash
npm run build
```

#### 6. Configure variáveis de ambiente

```bash
cp .env.example .env
nano .env
```

Edite o arquivo:
```
PORT=3001
NODE_ENV=production
```

#### 7. Inicie o servidor

```bash
npm start
```

#### 8. (Recomendado) Use PM2 para manter rodando

```bash
# Instala PM2 globalmente
sudo npm install -g pm2

# Inicia o servidor com PM2
pm2 start server.js --name whatsapp-disparo

# Configura para iniciar no boot
pm2 startup
pm2 save
```

#### 9. (Opcional) Configure Nginx como proxy reverso

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

### Opção 2: Deploy com Docker

#### 1. Crie o Dockerfile (já incluído)

```dockerfile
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

# Expõe a porta
EXPOSE 3001

# Variáveis de ambiente
ENV NODE_ENV=production
ENV PORT=3001

# Comando de início
CMD ["npm", "start"]
```

#### 2. Build e rode o container

```bash
docker build -t whatsapp-disparo .
docker run -d -p 3001:3001 -v $(pwd)/data:/app/data --name whatsapp-disparo whatsapp-disparo
```

---

## 📁 Estrutura do Projeto

```
whatsapp-disparo/
├── server.js           # Servidor Express + API
├── package.json        # Dependências do servidor
├── .env               # Configurações
├── whatsapp_disparo.db # Banco de dados SQLite (criado automaticamente)
├── uploads/           # Pasta temporária para uploads
└── client/            # Frontend React
    ├── src/
    │   ├── App.jsx    # Componente principal
    │   ├── main.jsx   # Entry point
    │   └── index.css  # Estilos
    ├── package.json
    └── vite.config.js
```

---

## 🔌 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/health` | Health check |
| GET | `/api/contacts` | Lista todos os contatos |
| POST | `/api/contacts` | Adiciona um contato |
| POST | `/api/contacts/upload` | Upload de planilha |
| DELETE | `/api/contacts/:id` | Remove um contato |
| DELETE | `/api/contacts` | Remove todos os contatos |
| POST | `/api/contacts/reset-status` | Reseta status para reenvio |
| POST | `/api/send` | Envia mensagem para um contato |
| GET | `/api/history` | Histórico de envios |
| GET | `/api/stats` | Estatísticas |
| GET/POST | `/api/settings` | Configurações |

---

## ⚠️ Notas Importantes

1. **Limite de 50 contatos por disparo** - Para evitar bloqueios
2. **Delay mínimo recomendado: 5 segundos** - Evita ser marcado como spam
3. **O banco de dados é local** - O arquivo `whatsapp_disparo.db` contém todos os dados
4. **Faça backup do banco** - Copie o arquivo `.db` regularmente

---

## 🛠️ Troubleshooting

### Erro: "Cannot find module 'better-sqlite3'"
```bash
npm rebuild better-sqlite3
```

### Erro de permissão no Linux
```bash
sudo chown -R $USER:$USER /home/usuario/whatsapp-disparo
```

### Porta já em uso
```bash
# Encontra o processo usando a porta
lsof -i :3001
# Mata o processo
kill -9 <PID>
```

---

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Se o Node.js está na versão 18+
2. Se todas as dependências foram instaladas
3. Se a porta 3001 está disponível
4. Os logs do servidor para erros específicos
