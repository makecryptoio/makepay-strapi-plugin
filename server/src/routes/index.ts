export default {
  'content-api': {
    type: 'content-api',
    routes: [
      {
        method: 'POST',
        path: '/payment-links',
        handler: 'plugin::makepay.makepay.createPaymentLink',
        config: { policies: [] },
      },
      {
        method: 'GET',
        path: '/payment-links/:uid',
        handler: 'plugin::makepay.makepay.getPaymentLink',
        config: { policies: [] },
      },
      {
        method: 'POST',
        path: '/customers',
        handler: 'plugin::makepay.makepay.createCustomer',
        config: { policies: [] },
      },
      {
        method: 'POST',
        path: '/bookkeeping/invoices',
        handler: 'plugin::makepay.makepay.createBookkeepingInvoice',
        config: { policies: [] },
      },
      {
        method: 'POST',
        path: '/bookkeeping/invoices/:invoiceId/payment-link',
        handler: 'plugin::makepay.makepay.createInvoicePaymentLink',
        config: { policies: [] },
      },
      {
        method: 'POST',
        path: '/webhooks',
        handler: 'plugin::makepay.makepay.verifyWebhook',
        config: { auth: false, policies: [] },
      },
    ],
  },
};
