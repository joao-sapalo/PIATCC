# 🚀 Dashboard Backend

Backend para plataforma/dashboard construído com **Node.js + Express + MySQL**.

---

## 📦 Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Dev server:** Vite + vite-node
- **Base de dados:** MySQL 8+
- **Autenticação:** JWT + Refresh Tokens (rotação automática)
- **Segurança:** Helmet, CORS, Rate Limiting, bcrypt

---

## ⚙️ Instalação

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
# Editar .env com os teus dados
```

### 3. Criar a base de dados
```bash
mysql -u root -p < sql/schema.sql
```

### 4. Iniciar o servidor
```bash
# Desenvolvimento (com hot reload)
npm run dev

# Produção
npm start
```

---

## 🔐 Autenticação

### Fluxo JWT
1. O cliente faz login → recebe `accessToken` (15min) + `refreshToken` (7 dias)
2. Usa o `accessToken` no header: `Authorization: Bearer <token>`
3. Quando o access token expira (código `TOKEN_EXPIRED`), usa o refresh token para obter um novo par
4. Ao fazer logout, o refresh token é revogado

### Credenciais iniciais (Admin)
```
Email:    admin@dashboard.com
Password: Admin@123
```
> ⚠️ **Alterar a password após o primeiro login!**

---

## 📡 Endpoints

### Auth
| Método | URL | Acesso | Descrição |
|--------|-----|--------|-----------|
| POST | `/api/auth/register` | Público | Criar conta |
| POST | `/api/auth/login` | Público | Login |
| POST | `/api/auth/refresh` | Público | Renovar tokens |
| POST | `/api/auth/logout` | Público | Logout |
| GET  | `/api/auth/me` | Autenticado | Dados do utilizador atual |

### Utilizadores
| Método | URL | Acesso | Descrição |
|--------|-----|--------|-----------|
| GET  | `/api/users` | Admin | Listar todos (paginado) |
| GET  | `/api/users/:id` | Próprio/Admin | Ver utilizador |
| PUT  | `/api/users/:id` | Próprio/Admin | Atualizar utilizador |
| DELETE | `/api/users/:id` | Admin | Desativar utilizador |

### Dashboard
| Método | URL | Acesso | Descrição |
|--------|-----|--------|-----------|
| GET | `/api/dashboard/stats` | Admin | Estatísticas gerais |
| GET | `/api/dashboard/recent-activity` | Admin | Atividade recente |
| GET | `/api/dashboard/users-chart` | Admin | Dados gráfico (últimos 6 meses) |

---

## 🗄️ Base de dados

**Tabelas:**
- `users` — utilizadores do sistema
- `refresh_tokens` — tokens de refresh (com revogação)
- `audit_logs` — registo de ações
- `user_profiles` — informação extra de perfil

---

## 📁 Estrutura
```
backend/
├── sql/
│   └── schema.sql          # Schema completo da BD
├── src/
│   ├── config/
│   │   └── database.js     # Pool de conexões MySQL
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── users.controller.js
│   │   └── dashboard.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── validate.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── users.routes.js
│   │   └── dashboard.routes.js
│   └── server.js
├── .env.example
├── package.json
└── vite.config.js
```
