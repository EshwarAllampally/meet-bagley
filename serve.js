// Shows the site on this PC: node serve.js, then http://localhost:4173
// node serve.js wifi  also opens it to phones on the same Wi-Fi, and prints the address.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), PORT = 4173;
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const PUBLIC = /^(index\.html|blog\.html|style\.css|page\.js|mini\.js|world\.js|blog\.js|invite\.html|invite\.js|invite-lock\.js|mark\.js|index\.md|story\.md|llms\.txt|sitemap\.xml|fonts\/[\w .-]+|img\/[\w .-]+)$/; // nothing else in this folder is served
const answer = (q, r) => {
  let name; try { name = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'; } catch { return r.writeHead(400).end(); }
  if (!PUBLIC.test(name) || name.includes('..')) return r.writeHead(404).end('Not found');
  fs.readFile(path.join(__dirname, name), (e, d) => e ? r.writeHead(404).end('Not found') : r.writeHead(200, { 'content-type': TYPE[path.extname(name)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d));
};
const open = host => http.createServer(answer).on('error', e => console.log(host + ': ' + e.message)).listen(PORT, host, () => console.log(`http://${host}:${PORT}`));
open('127.0.0.1');
if (process.argv[2] === 'wifi') for (const [name, list] of Object.entries(os.networkInterfaces())) if (/wi-?fi|wlan/i.test(name)) for (const a of list) if (a.family === 'IPv4') open(a.address);
