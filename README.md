# 🐾 PetPaw

Aplicação web para gerenciamento de pets e carteirinha de vacinação. Desenvolvida com HTML, Tailwind CSS, JavaScript e Supabase como backend.

---

## ✨ Funcionalidades

- **Autenticação** — Cadastro e login de usuários via Supabase Auth
- **Meus Pets** — CRUD completo: cadastrar, visualizar, editar e remover pets
- **Carteirinha de Vacinas** — CRUD completo de vacinas vinculadas a cada pet, com alertas de doses próximas ao vencimento
- **Biblioteca de Raças** — Catálogo com mais de 170 raças via TheDogAPI, com busca, filtro por grupo e modal de detalhes
- **Dashboard** — Painel inicial com estatísticas e atalhos rápidos

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | HTML5, JavaScript (ES Modules) |
| Estilização | Tailwind CSS v3 + PostCSS |
| Build | Vite 6 |
| Backend / Auth | Supabase (PostgreSQL + Auth + RLS) |
| API externa | TheDogAPI |
| Alertas | SweetAlert2 |
| Deploy | GitHub Pages via `gh-pages` |

---

## 🗄️ Banco de Dados

O projeto possui duas tabelas no Supabase:

### `pets`
| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid PK | Identificador único |
| `user_id` | uuid FK | Referência ao usuário autenticado (`auth.users`) |
| `nome` | text | Nome do pet _(obrigatório)_ |
| `raca` | text | Raça do animal |
| `idade` | int | Idade em anos (0–30) |
| `sexo` | text | `macho` ou `femea` |
| `foto_url` | text | URL pública da foto |
| `observacoes` | text | Informações adicionais |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Atualizado automaticamente por trigger |

### `vacinas`
| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid PK | Identificador único |
| `pet_id` | uuid FK | Referência ao pet (`public.pets`) |
| `nome_vacina` | text | Nome da vacina _(obrigatório)_ |
| `data_aplicacao` | date | Data de aplicação _(obrigatório)_ |
| `proxima_dose` | date | Data prevista para a próxima dose |
| `fabricante` | text | Fabricante do imunobiológico |
| `lote` | text | Número do lote |
| `observacoes` | text | Observações adicionais |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Atualizado automaticamente por trigger |

> Ambas as tabelas têm **Row Level Security (RLS)** ativada: cada usuário acessa apenas seus próprios registros.

---

## 🚀 Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) v18 ou superior
- Conta no [Supabase](https://supabase.com) com projeto criado

### 1. Clone o repositório

```bash
git clone https://github.com/SEU_USUARIO/petpaw.git
cd petpaw
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Abra `.env` e preencha com as credenciais do seu projeto Supabase:

```env
VITE_SUPABASE_URL=https://SEU_PROJETO_ID.supabase.co
VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
VITE_DOG_API_KEY=sua_chave_thedogapi
VITE_DOG_API_URL=https://api.thedogapi.com/v1/breeds
```

> Encontre a URL e a Anon Key em: **Supabase Dashboard → Settings → API**

### 4. Crie as tabelas no Supabase

No **SQL Editor** do Supabase, execute o conteúdo do arquivo `supabase.sql`.

### 5. Desative a confirmação de e-mail _(recomendado para desenvolvimento)_

No painel do Supabase: **Authentication → Providers → Email** → desative **"Confirm email"**.

### 6. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173).

---

## 📦 Deploy no GitHub Pages

### 1. Configure o nome do repositório no `vite.config.js`

Abra `vite.config.js` e altere a propriedade `base` para o nome exato do seu repositório:

```js
// vite.config.js
base: '/nome-do-seu-repositorio/',
```

> Exemplo: se o repositório é `github.com/joao/petpaw`, use `base: '/petpaw/'`

### 2. Configure as variáveis de ambiente no GitHub

As variáveis do `.env` **não são enviadas ao GitHub** (estão no `.gitignore`).
Você precisa adicioná-las como **Secrets** no repositório:

1. No GitHub, acesse **Settings → Secrets and variables → Actions**
2. Clique em **New repository secret** e adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_DOG_API_KEY`
   - `VITE_DOG_API_URL`

### 3. Publique

```bash
npm run deploy
```

Isso executa `vite build` e publica a pasta `dist/` no branch `gh-pages` automaticamente.

Após alguns minutos, o site estará disponível em:
```
https://SEU_USUARIO.github.io/nome-do-repositorio/
```

> **Atenção:** Acesse **Settings → Pages** no repositório e confirme que o source está apontando para o branch `gh-pages`.

---

## 📁 Estrutura do projeto

```
petpaw/
├── index.html              # Entrada raiz (redireciona para login ou início)
├── pages/
│   ├── login.html
│   ├── inicio.html
│   ├── pets.html
│   ├── vacinas.html
│   └── racas.html
├── css/
│   └── style.css           # Tailwind + componentes customizados
├── js/
│   ├── index.js            # Roteamento inicial
│   ├── lib/
│   │   ├── supabase.js     # Cliente Supabase
│   │   ├── auth.js         # Funções de autenticação
│   │   └── dogapi.js       # Integração TheDogAPI
│   ├── pages/
│   │   ├── login.js
│   │   ├── inicio.js
│   │   ├── pets.js
│   │   ├── vacinas.js
│   │   └── racas.js
│   └── ui/
│       └── layout.js       # Sidebar e header reutilizáveis
├── supabase.sql            # Script completo de criação do banco
├── .env.example            # Modelo de variáveis de ambiente
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

---

## 📄 Licença

Este projeto foi desenvolvido para fins acadêmicos.
