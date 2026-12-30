// Live public API of the German site plus the analytics seed that is about to be released.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const sql = readFileSync(process.argv[2], 'utf8');
const measurementId = sql.match(/"(G-[A-Z0-9]+)"/)[1];
const sections = Object.fromEntries([...sql.matchAll(/'(<h3>6\.[^']+)'[\s\S]*?`slug` = '([^']+)'/g)].map(([, html, slug]) => [slug, html]));

createServer(async (request, response) => {
  const send = (status, body) => response.writeHead(status, { 'content-type': 'application/json' }).end(body);
  try {
    const live = await fetch('https://www.guezelwebdesign.com' + request.url, { headers: { accept: 'application/json' } });
    const body = await live.text();
    if (live.ok && request.url.includes('/site_settings?') && request.url.includes('ga4_measurement_id')) {
      const rows = JSON.parse(body).filter((row) => row.key !== 'ga4_measurement_id');
      return send(200, JSON.stringify([...rows, { key: 'ga4_measurement_id', locale: '*', value: measurementId }]));
    }
    const slug = Object.keys(sections).find((name) => request.url.includes('/' + name));
    if (!slug || !live.ok) return send(live.status, body);
    const page = JSON.parse(body);
    const html = JSON.parse(page.content).html;
    return send(200, JSON.stringify({ ...page, content: JSON.stringify({ html: html.includes('Google Analytics') ? html : html + sections[slug] }) }));
  } catch (error) { return send(502, JSON.stringify({ error: String(error) })); }
}).listen(18898, '127.0.0.1');
