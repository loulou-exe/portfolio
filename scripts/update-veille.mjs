#!/usr/bin/env node
/* =====================================================================
   Archive locale des flux RSS de la rubrique Veille
   ---------------------------------------------------------------------
   Lit les sources de js/content.js (veille.sources), télécharge chaque flux
   côté serveur (donc sans blocage CORS) et écrit data/veille.json, que le
   site lit ensuite sur le même domaine.

   Usage (Node 18 ou plus, aucune dépendance) :
       node scripts/update-veille.mjs
   Automatisation : .github/workflows/veille.yml l'exécute toutes les 3 heures.

   Si une source échoue, ses anciens articles sont conservés (rien n'est effacé
   à cause d'une panne passagère) et l'erreur est notée dans le fichier.
   ===================================================================== */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'data/veille.json');

/* ---------- parseur minimal RSS 2.0 / Atom (sans dépendance) ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}
function unCdata(s) { return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'); }
function tag(block, names) {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m && m[1].trim()) return m[1].trim();
  }
  return '';
}
function plain(html) {
  const raw = unCdata(html);
  /* si le contenu était échappé (&lt;p&gt;) on le décode d'abord, puis on retire les balises */
  const text = decode(/<[a-z!][^>]*>/i.test(raw) ? raw : decode(raw))
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ');
  return decode(text).replace(/\s+/g, ' ').trim()
    .replace(/(Cet article|L['’]article|The post)[\s\S]*?(est apparu en premier sur|appeared first on)[\s\S]*$/i, '').trim();
}
function truncate(s, n) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n), sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-–]+$/, '') + '…';
}
export function parseFeed(xml) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  const items = [];
  for (const b of blocks) {
    let link = unCdata(tag(b, ['link'])).trim();
    if (!link) {                                     /* Atom : <link href="…" rel="alternate"/> */
      const links = [...b.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
      const alt = links.find((a) => !/rel=/.test(a) || /rel=["']alternate["']/.test(a)) || links[0] || '';
      link = (alt.match(/href=["']([^"']+)["']/) || [])[1] || '';
    }
    if (!link) { const g = decode(unCdata(tag(b, ['guid', 'id']))).trim(); if (/^https?:\/\//i.test(g)) link = g; }
    link = decode(link);
    const title = plain(tag(b, ['title']));
    if (!title || !/^https?:\/\//i.test(link)) continue;
    const ts = Date.parse(decode(unCdata(tag(b, ['pubDate', 'published', 'updated', 'dc:date']))));
    items.push({
      title, link,
      date: Number.isNaN(ts) ? null : new Date(ts).toISOString(),
      summary: truncate(plain(tag(b, ['description', 'summary', 'content:encoded', 'content'])), 260)
    });
  }
  if (!items.length) throw new Error('flux vide ou format non reconnu');
  return items;
}

/* ---------- téléchargement ---------- */
async function download(url, ms) {
  const res = await fetch(url, {
    redirect: 'follow', signal: AbortSignal.timeout(ms),
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioVeilleBot/1.0)', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5' }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.text();
}

async function main() {
  const ctx = vm.createContext({});
  vm.runInContext(readFileSync(resolve(ROOT, 'js/content.js'), 'utf8'), ctx);
  const cfg = ctx.PORTFOLIO?.veille;
  if (!cfg?.sources) throw new Error('veille.sources introuvable dans js/content.js');
  const max = cfg.rss?.maxParSource ?? 30, ms = (cfg.rss?.delaiMaxSecondes ?? 12) * 2000;

  let previous = { items: [] };
  if (existsSync(OUT)) { try { previous = JSON.parse(readFileSync(OUT, 'utf8')); } catch { /* fichier abîmé : on repart de zéro */ } }

  const report = {}, items = [];
  for (const src of cfg.sources.filter((s) => s.actif !== false)) {
    const urls = [src.url, ...(src.urlsSecours || [])].filter(Boolean);
    let got = null, lastErr = '';
    for (const u of urls) {
      try { got = { url: u, items: parseFeed(await download(u, ms)) }; break; }
      catch (e) { lastErr = `${u} : ${e.message}`; }
    }
    if (got) {
      const list = got.items.sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, max);
      list.forEach((i) => items.push({ ...i, source: src.id }));
      report[src.id] = { ok: true, url: got.url, count: list.length };
      console.log(`✔ ${src.nom} : ${list.length} articles (${got.url})`);
    } else {
      const old = previous.items.filter((i) => i.source === src.id);
      old.forEach((i) => items.push(i));
      report[src.id] = { ok: false, count: old.length, error: lastErr, keptFromPrevious: old.length > 0 };
      console.warn(`✖ ${src.nom} : ${lastErr}${old.length ? ` — ${old.length} anciens articles conservés` : ''}`);
    }
  }
  mkdirSync(dirname(OUT), { recursive: true });
  const anyOk = Object.values(report).some((r) => r.ok);
  writeFileSync(OUT, JSON.stringify({
    generatedAt: anyOk ? new Date().toISOString() : (previous.generatedAt ?? null), sources: report, items
  }, null, 1) + '\n');
  console.log(`→ ${items.length} articles écrits dans data/veille.json`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
