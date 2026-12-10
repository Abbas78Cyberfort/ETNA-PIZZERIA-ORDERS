import { getStore } from '@netlify/blobs';

export default async (req) => {
  const store = getStore('etna-orders');
  const { blobs } = await store.list();

  const orders = [];
  for (const item of blobs) {
    const order = await store.get(item.key, { type: 'json' });
    if (order) orders.push(order);
  }

  orders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  return new Response(JSON.stringify({ orders }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
};
