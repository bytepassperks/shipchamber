// Backward-compatibility proxy.
// Older ShipChamber builds default to this workers.dev host; forward every
// request to the live API so they see the current D1 data.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.host = 'api.shipchamber.com';

    const headers = new Headers(request.headers);
    headers.delete('host');

    const init = { method: request.method, headers, redirect: 'manual' };
    if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;

    return fetch(url.toString(), init);
  },
};
