# Quasar Estoque Supabase (quasar-estoque-supabase)

Project built on the YouTube Quasar + Supabase course: [Playlist on YouTube](https://www.youtube.com/watch?v=6ep8cy6pP74&list=PLBjvYfV_TvwIfgvouZCaLtgjYdrWQL02d&index=1)

## Configuration

The existing Supabase URL and public anon key are passed to the client by
`build.defineEnv` in `quasar.config.js`. Keep Supabase policies and credentials
managed in the Supabase project; never add a service-role key to the client app.

## Install the dependencies
```bash
yarn
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)
```bash
yarn dev
```

### Run the unit tests
```bash
yarn test
```

### Lint the files
```bash
yarn run lint
```

### Build the app for production
```bash
yarn build
```

### Customize the configuration
See [Quasar CLI with Vite](https://quasar.dev/quasar-cli-vite/quasar-config-file).

## Banco de dados (Supabase)

No SQL Editor do Supabase, aplique as migrações nesta ordem:

1. `supabase/migrations/20261215111000_create_storage_buckets.sql`
2. `supabase/migrations/20261215112900_create_app_tables.sql`
3. `supabase/migrations/20261229120000_indexes_functions_and_rules.sql`

A terceira migração segue o padrão de `quasar-restaurante-supabase` e adiciona:

- **Índices** compostos/únicos para as consultas da vitrine e do painel (`config_user_id_uidx`,
  `product_user_id_category_id_idx`, `product_user_id_created_at_idx`,
  `category_user_id_created_at_idx`).
- **Funções**: `is_store_owner`, `create_config_for_new_user` (trigger no cadastro),
  `get_my_config` e as RPCs públicas `get_storefront_config`,
  `get_storefront_categories` e `get_storefront_products`.
- **Regras**: políticas RLS de leitura pública e gerenciamento pelo proprietário
  (com validação de categoria do mesmo lojista), grants explícitos por role e
  políticas de leitura/upload/atualização/exclusão nos buckets `products` e `paralax`.

As RPCs `get_storefront_*` estão disponíveis para consultas futuras; o aplicativo
atual continua lendo `category`, `config` e `product` diretamente.
