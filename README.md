# Quasar Estoque Supabase

Aplicação web para **controle de estoque** e **vitrine pública de produtos**, desenvolvida com **Quasar Framework (Vue 3)** e **Supabase**. O projeto permite cadastrar categorias e produtos, personalizar a identidade da loja e compartilhar um catálogo público com contato direto por WhatsApp.

## Visão geral

O sistema foi pensado para pequenos negócios que precisam organizar o estoque e, ao mesmo tempo, divulgar produtos em uma vitrine online simples.

- **Painel administrativo**: visão geral, cadastro de categorias, cadastro de produtos e configurações da loja.
- **Vitrine pública**: página pública com produtos, busca, filtro por categoria, detalhes do produto e botão de contato via WhatsApp.
- **Autenticação**: login, cadastro, confirmação de e-mail, recuperação e redefinição de senha.
- **Personalização**: nome da loja, telefone, imagem de destaque e cores da marca.
- **PWA**: configuração de manifesto e service worker para instalação como aplicativo.

## Funcionalidades

### Área administrativa (autenticada)
- Dashboard com contagem de categorias e produtos.
- CRUD de categorias.
- CRUD de produtos com imagem, descrição, quantidade, preço e categoria.
- Upload de imagens para o Storage do Supabase.
- Configuração da loja (nome, telefone, banner/paralaxe e cores).
- Menu lateral com navegação e perfil do usuário.

### Vitrine pública
- Acesso por rota pública: `/product-public/:id`.
- Exibição dos produtos da loja com imagem, nome e preço.
- Busca por texto e filtro por categoria.
- Paginação da listagem.
- Modal com detalhes do produto.
- Link de contato via WhatsApp com mensagem pré-preenchida contendo produto e preço.

## Tecnologias

- [Quasar Framework](https://quasar.dev/) (Vite)
- [Vue 3](https://vuejs.org/)
- [Vue Router](https://router.vuejs.org/)
- [Supabase](https://supabase.com/) (Auth, Database/Postgres, Storage e RLS)
- [Axios](https://axios-http.com/)
- [Vitest](https://vitest.dev/) + Vue Test Utils
- [ESLint](https://eslint.org/)

## Estrutura do projeto

```text
.
├── public/                  # Arquivos públicos estáticos
├── src/
│   ├── boot/                # Boot files do Quasar (Supabase, Axios, tema)
│   ├── components/          # Componentes reutilizáveis
│   ├── composables/         # Composables (API, auth, marca, notify)
│   ├── layouts/             # Layouts (login e painel)
│   ├── pages/               # Páginas da aplicação
│   │   ├── category/        # Listagem e formulário de categorias
│   │   ├── config/          # Configurações da loja
│   │   └── product/         # Listagem, formulário e vitrine pública
│   ├── router/              # Rotas e guards
│   ├── services/            # Cliente Supabase
│   └── utils/               # Utilitários (formatação)
├── src-pwa/                 # Manifesto e service worker (PWA)
├── supabase/
│   └── migrations/          # Migrações SQL do banco e storage
├── tests/                   # Testes unitários
├── quasar.config.js         # Configuração do Quasar
└── package.json
```

## Pré-requisitos

- **Node.js** >= 22.22.0
- **Yarn** (recomendado) ou npm
- Um projeto no [Supabase](https://supabase.com/)

## Configuração

### 1. Instalar dependências

```bash
yarn
```

### 2. Configurar variáveis de ambiente (Supabase)

Crie um arquivo `.env` na raiz do projeto (ele já é ignorado pelo Git) com as credenciais do seu projeto Supabase:

```env
QCLI_SUPABASE_URL=https://SEU-PROJETO.supabase.co
QCLI_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_ANON
```

O cliente é inicializado em `src/services/supabase.js` e lê as variáveis via `import.meta.env`, com fallback para nomes legados:

- `QCLI_SUPABASE_URL` (ou `SUPABASE_URL`)
- `QCLI_SUPABASE_ANON_KEY` (ou `SUPABASE_KEY`)

> **Importante:** utilize apenas a chave pública (**anon/publishable**) no cliente. **Nunca** adicione a chave `service_role` no frontend. As regras de acesso devem ser garantidas por políticas RLS no Supabase.

### 3. Aplicar migrações do banco

No **SQL Editor** do Supabase, aplique as migrações na ordem abaixo:

1. `supabase/migrations/20261215111000_create_storage_buckets.sql`
2. `supabase/migrations/20261215112900_create_app_tables.sql`
3. `supabase/migrations/20261229120000_indexes_functions_and_rules.sql`

O que essas migrações cobrem:

- Criação dos buckets de Storage (`products` e `paralax`).
- Criação das tabelas `category`, `config` e `product`.
- Índices para consultas do painel e da vitrine.
- Funções auxiliares/RPCs (`is_store_owner`, `get_my_config`, `get_storefront_*`, etc.).
- Políticas RLS para leitura pública da vitrine e escrita restrita ao proprietário.
- Políticas de acesso aos arquivos no Storage.

> Observação: as RPCs `get_storefront_*` ficam disponíveis para consultas públicas; a aplicação atual também realiza leituras diretas nas tabelas `category`, `config` e `product`.

## Executando o projeto

### Desenvolvimento

```bash
yarn dev
```

A aplicação será iniciada em modo de desenvolvimento (hot reload).

### Build de produção

```bash
yarn build
```

### Testes

```bash
yarn test
```

Modo watch:

```bash
yarn test:watch
```

### Lint

```bash
yarn lint
```

## Scripts disponíveis

| Script | Descrição |
|---|---|
| `yarn dev` | Inicia o servidor de desenvolvimento do Quasar |
| `yarn build` | Gera o build de produção |
| `yarn test` | Executa os testes unitários com Vitest |
| `yarn test:watch` | Executa os testes em modo watch |
| `yarn lint` | Executa o ESLint no código-fonte e testes |

## Rotas principais

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Autenticação do usuário |
| `/register` | Público | Cadastro de usuário |
| `/forgot-password` | Público | Solicitação de recuperação de senha |
| `/reset-password` | Público | Redefinição de senha |
| `/email-confirmation` | Público | Confirmação de e-mail |
| `/product-public/:id` | Público | Vitrine pública da loja (por ID do usuário/loja) |
| `/me` | Autenticado | Dashboard / visão geral |
| `/category` | Autenticado | Listagem de categorias |
| `/form-category/:id?` | Autenticado | Criação/edição de categoria |
| `/product` | Autenticado | Listagem de produtos |
| `/form-product/:id?` | Autenticado | Criação/edição de produto |
| `/form-config/:id?` | Autenticado | Configurações da loja |

## Modelo de dados (resumo)

- **category**: categorias do catálogo (`name`, `description`, `user_id`).
- **product**: produtos (`name`, `description`, `amount`, `price`, `category_id`, `img_url`, `user_id`).
- **config**: configuração da loja (`name`, `phone`, `primary`, `secondary`, `paralax_url`, `user_id`).

As tabelas possuem RLS habilitado: a vitrine pode ser lida publicamente, enquanto operações de escrita são restritas ao proprietário autenticado.

## PWA

O projeto possui configuração PWA (`src-pwa/manifest.json` e `quasar.config.js`) com nome, tema e ícones da aplicação, permitindo instalação em dispositivos compatíveis.

## Boas práticas e segurança

- Não exponha chaves privadas do Supabase no frontend.
- Mantenha as políticas RLS ativas e revisadas no projeto Supabase.
- Valide o ambiente (URL/chave) antes de publicar.
- Revise permissões dos buckets de Storage ao implantar em produção.

## Licença

Este projeto é privado (`private: true`) e destinado ao uso do autor/projeto.

## Autor

**Guilherme Moreira**  
guipassoskt@gmail.com
