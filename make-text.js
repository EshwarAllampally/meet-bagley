// Writes the text versions of both pages, index.md and story.md, from the pages themselves. Run it after changing any words: node make-text.js
const fs = require('fs'), SITE = 'https://eshwarallampally.github.io/meet-bagley/';
// The text copies would show the email address, so they point to LinkedIn instead.
const link = u => u.startsWith('mailto:') ? 'https://www.linkedin.com/in/eshwarallampally' : /^(https?|mailto):/.test(u) ? u : new URL(u, SITE).href;
const words = s => s.replace(/<br>/g, ' ').replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, u, t) => '[' + t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() + '](' + link(u) + ')').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
for (const [from, to] of [['index.html', 'index.md'], ['blog.html', 'story.md']]) {
  const main = fs.readFileSync(from, 'utf8').split('<main>')[1].split('</main>')[0].replace('>Email me<', '>Tell me<').replace(/<p id="(micline|clock)"[\s\S]*?<\/p>/g, '').replace(/<p><a href="index.html">See what it does[\s\S]*?<\/p>/, '').replace(/<br><a class="as-text"[^\n]*?See this page in 3D<\/a>/, '').replace(/<li><a href="([^"]+)"[^>]*><b>([^<]*)<\/b><span>([^<]*)<\/span><\/a><\/li>/g, '<li><a href="$1">$2</a>: $3</li>');
  const out = []; for (const [, tag, body] of main.matchAll(/<(h1|h2|p|li|dt|dd|a id="send")\b[^>]*>([\s\S]*?)<\/(?:h1|h2|p|li|dt|dd|a)>/g)) { if (tag.startsWith('a')) { out.push('[' + words(body) + '](https://www.linkedin.com/in/eshwarallampally)'); continue; } const inner = tag === 'p' || tag === 'li' ? main.slice(main.indexOf(body), main.indexOf('</' + tag + '>', main.indexOf(body))) : body, t = words(inner); if (t) out.push({ h1: '# ', h2: '## ', dt: '### ', li: '- ' }[tag] ? { h1: '# ', h2: '## ', dt: '### ', li: '- ' }[tag] + t : t); }
  fs.writeFileSync(to, out.join('\n\n').replace(/(^- .*)\n\n(?=- )/gm, '$1\n') + '\n'); console.log(to);
}
