import {
  buildInvoicePaymentLinkBody,
  buildPaymentLinkBody,
  parseWebhookEvent,
  verifiedWebhookResponse,
} from '../utils/makepay';

interface MakePayConfig {
  baseUrl: string;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

function config(strapi: any): MakePayConfig {
  return strapi.config.get('plugin::makepay') as MakePayConfig;
}

export default ({ strapi }: { strapi: any }) => ({
  async createPaymentLink(payload: Record<string, unknown>) {
    return request(strapi, 'POST', '/api/partner/v1/makepay/payment-links', buildPaymentLinkBody(payload));
  },

  async getPaymentLink(uid: string) {
    return request(strapi, 'GET', `/api/partner/v1/makepay/payment-links/${encodeURIComponent(uid)}`);
  },

  async createCustomer(customer: Record<string, unknown>) {
    return request(strapi, 'POST', '/api/partner/v1/makepay/customers', customer);
  },

  async createBookkeepingInvoice(invoice: Record<string, unknown>) {
    return request(strapi, 'POST', '/api/partner/v1/makepay/bookkeeping/invoices', invoice);
  },

  async createInvoicePaymentLink(invoiceId: string, options: Record<string, unknown>) {
    return request(
      strapi,
      'POST',
      `/api/partner/v1/makepay/bookkeeping/invoices/${encodeURIComponent(invoiceId)}/payment-link`,
      buildInvoicePaymentLinkBody(options),
    );
  },

  async verifyWebhook(rawBody: string, signatureHeader: string | undefined) {
    const event = parseWebhookEvent(rawBody, signatureHeader, config(strapi).webhookSecret);
    strapi.eventHub?.emit?.('makepay.webhook', event);
    return verifiedWebhookResponse(event);
  },
});

async function request(strapi: any, method: string, path: string, body?: Record<string, unknown>) {
  const makepayConfig = config(strapi);
  if (!makepayConfig.keyId || !makepayConfig.keySecret) {
    throw new Error('MakePay key ID and key secret must be configured.');
  }

  const response = await fetch(`${makepayConfig.baseUrl.replace(/\/+$/, '')}${path}`, {
    method,
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'X-MakeCrypto-Key-Id': makepayConfig.keyId,
      'X-MakeCrypto-Key-Secret': makepayConfig.keySecret,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(`MakePay returned HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  return payload;
}
