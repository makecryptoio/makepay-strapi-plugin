import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import {
  buildInvoicePaymentLinkBody,
  buildPaymentLinkBody,
  parseWebhookEvent,
  verifyWebhookSignature,
} from '../server/src/utils/makepay';

test('builds payment link body for MakePay Partner API', () => {
  assert.deepEqual(
    buildPaymentLinkBody({
      title: 'Pro plan',
      amount: '49.00',
      currency: 'USD',
    }),
    {
      status: 'active',
      sendPaymentRequestEmail: false,
      payload: {
        title: 'Pro plan',
        amount: '49.00',
        currency: 'USD',
      },
    },
  );
});

test('builds invoice payment link body', () => {
  assert.deepEqual(buildInvoicePaymentLinkBody({ sendPaymentRequestEmail: true }), {
    status: 'active',
    sendPaymentRequestEmail: true,
  });
});

test('verifies webhook signatures', () => {
  const rawBody = '{"id":"evt_test","type":"payment_link.paid"}';
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', 'whsec_test').update(`${timestamp}.${rawBody}`).digest('hex');

  assert.equal(verifyWebhookSignature(rawBody, `t=${timestamp},v1=${signature}`, 'whsec_test', timestamp), true);
  assert.equal(
    verifyWebhookSignature('{"id":"evt_tampered"}', `t=${timestamp},v1=${signature}`, 'whsec_test', timestamp),
    false,
  );
  assert.deepEqual(parseWebhookEvent(rawBody, `t=${timestamp},v1=${signature}`, 'whsec_test'), {
    id: 'evt_test',
    type: 'payment_link.paid',
  });
});
