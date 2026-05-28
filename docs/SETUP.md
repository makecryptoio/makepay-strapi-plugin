# Setup

1. Install `strapi-plugin-makepay`.
2. Add the plugin config in `config/plugins.ts`.
3. Store MakePay credentials in server environment variables.
4. Protect payment-link creation endpoints with Strapi policies or API tokens.
5. Point MakePay webhooks at `/api/makepay/webhooks`.

The plugin is intentionally server-only so key secrets never enter Strapi admin
browser code.
