import { createHmac, timingSafeEqual } from 'node:crypto';

export function buildPaymentLinkBody(payload: Record<string, unknown>) {
  return {
    status: String(payload.status ?? 'active'),
    sendPaymentRequestEmail: payload.sendPaymentRequestEmail ?? false,
    payload,
  };
}

export function buildInvoicePaymentLinkBody(options: Record<string, unknown>) {
  return {
    status: String(options.status ?? 'active'),
    sendPaymentRequestEmail: options.sendPaymentRequestEmail ?? false,
  };
}

export function parseWebhookEvent(rawBody: string, signatureHeader: string | undefined, secret: string) {
  if (!verifyWebhookSignature(rawBody, signatureHeader, secret)) {
    throw new Error('Invalid MakePay signature.');
  }

  return JSON.parse(rawBody);
}

export function verifiedWebhookResponse(event: Record<string, unknown>) {
  return {
    ok: true,
    event,
  };
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  toleranceSeconds = 300,
) {
  if (!rawBody || !signatureHeader || !secret) {
    return false;
  }

  const parts = parseSignatureHeader(signatureHeader);
  const timestamp = Number(parts.t);
  const signature = parts.v1?.toLowerCase() ?? '';
  if (!Number.isFinite(timestamp) || timestamp <= 0 || !/^[0-9a-f]+$/i.test(signature)) {
    return false;
  }

  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return false;
  }

  // MakePay signs the exact timestamp.rawBody bytes delivered to Strapi.
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  const signatureBuffer = Buffer.from(signature, 'hex');

  return expectedBuffer.length === signatureBuffer.length && timingSafeEqual(expectedBuffer, signatureBuffer);
}

export function parseSignatureHeader(signatureHeader: string) {
  return Object.fromEntries(
    signatureHeader
      .split(',')
      .map((part) => part.trim().split('=', 2))
      .filter((part): part is [string, string] => part.length === 2 && part[0].length > 0),
  );
}
