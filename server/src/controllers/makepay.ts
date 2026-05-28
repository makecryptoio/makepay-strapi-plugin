function service(strapi: any) {
  return strapi.plugin('makepay').service('makepay');
}

export default ({ strapi }: { strapi: any }) => ({
  async createPaymentLink(ctx: any) {
    ctx.body = await service(strapi).createPaymentLink(ctx.request.body?.payload ?? ctx.request.body);
  },

  async getPaymentLink(ctx: any) {
    ctx.body = await service(strapi).getPaymentLink(ctx.params.uid);
  },

  async createCustomer(ctx: any) {
    ctx.body = await service(strapi).createCustomer(ctx.request.body);
  },

  async createBookkeepingInvoice(ctx: any) {
    ctx.body = await service(strapi).createBookkeepingInvoice(ctx.request.body);
  },

  async createInvoicePaymentLink(ctx: any) {
    ctx.body = await service(strapi).createInvoicePaymentLink(ctx.params.invoiceId, ctx.request.body ?? {});
  },

  async verifyWebhook(ctx: any) {
    const rawBody = ctx.request.rawBody ?? JSON.stringify(ctx.request.body ?? {});
    const signature = ctx.request.headers['x-makepay-signature'];
    ctx.body = await service(strapi).verifyWebhook(rawBody, signature);
  },
});
