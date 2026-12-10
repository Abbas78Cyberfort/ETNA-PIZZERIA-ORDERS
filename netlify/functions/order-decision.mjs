import { getStore } from '@netlify/blobs';

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const { orderId, action, etaMinutes } = await req.json();
  if (!orderId || !action) {
    return new Response(JSON.stringify({ error: 'Missing orderId or action' }), { status: 400 });
  }

  const store = getStore('etna-orders');
  const existing = await store.get(orderId, { type: 'json' });
  if (!existing) {
    return new Response(JSON.stringify({ error: 'Order not found' }), { status: 404 });
  }

  const updated = {
    ...existing,
    status: action === 'accept' ? 'accepted' : 'rejected',
    etaMinutes: action === 'accept' ? (etaMinutes || 20) : null,
    updatedAt: Date.now()
  };

  await store.setJSON(orderId, updated);

  return new Response(JSON.stringify({ ok: true, order: updated }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};
