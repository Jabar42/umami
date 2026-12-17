import { expect, test } from 'vitest';
import { getClientInfo, getLocation } from './detect';

// Fork Jabar42: el país de una visita reenviada por un proxy (true-client-ip) y una base GeoLite ausente.
const pedido = (headers: Record<string, string>) => new Request('https://umami.example/api/send', { method: 'POST', headers });

test('sin proxy, el país sale de la cabecera de Vercel', async () => {
  const info = await getClientInfo(pedido({ 'x-forwarded-for': '8.8.8.8', 'x-vercel-ip-country': 'CO' }), {});
  expect(info.country).toEqual('CO');
});

test('por un proxy no se usa la cabecera de Vercel (es la del proxy) y sin base no lanza', async () => {
  process.env.GEOLITE_DB_PATH = '/no/existe/GeoLite2-City.mmdb';
  globalThis['maxmind'] = undefined;
  const info = await getClientInfo(pedido({ 'true-client-ip': '2.2.2.2', 'x-vercel-ip-country': 'US' }), {});
  expect(info.ip).toEqual('2.2.2.2');
  expect(info.country).not.toEqual('US');
  await expect(getLocation('2.2.2.2', new Headers(), true)).resolves.toBeNull();
});
