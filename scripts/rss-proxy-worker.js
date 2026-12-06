/* =====================================================================
   PROXY RSS PERSONNEL — Cloudflare Worker (optionnel)
   ---------------------------------------------------------------------
   À utiliser seulement si tu veux des flux EN DIRECT malgré le blocage CORS.
   Ce proxy est sécurisé : il ne relaie QUE les flux listés ci-dessous (liste
   blanche), uniquement en GET, uniquement vers ton site, avec une taille et un
   délai limités. Ce n'est pas un proxy ouvert.

   Mise en place :
     1. Crée un compte Cloudflare gratuit → Workers & Pages → Create Worker.
     2. Colle ce fichier, adapte ALLOWED_ORIGIN et ALLOWED_FEEDS, déploie.
     3. Dans js/content.js : veille.rss.proxy = "https://ton-worker.ton-compte.workers.dev/"
   ===================================================================== */
const ALLOWED_ORIGIN = 'https://TON-SITE.example';   // origine exacte de ton portfolio (sans « / » final)
const ALLOWED_FEEDS = [                               // = les url / urlsSecours de veille.sources
  'https://cyber.gouv.fr/actualites/rss/',
  'https://cyber.gouv.fr/actualites/atom/',
  'https://www.cert.ssi.gouv.fr/feed/',
  'https://cert.cyber.gouv.fr/alerte/feed/',
  'https://cert.cyber.gouv.fr/cti/feed/',
  'https://www.cnil.fr/fr/rss.xml',
  'https://www.enisa.europa.eu/resolveuid/db2b76c88ed899fa6686a5a4a16d7ef5/RSS',
  'https://www.enisa.europa.eu/resolveuid/67ae856777742cbaffa839d438e0b59f/RSS',
  'https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml'
];
const MAX_BYTES = 2_000_000;

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin');
    const cors = { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN, Vary: 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    if (request.method !== 'GET') return new Response('Méthode refusée', { status: 405 });
    if (origin && origin !== ALLOWED_ORIGIN) return new Response('Origine refusée', { status: 403 });

    const target = new URL(request.url).searchParams.get('url');
    if (!target || !ALLOWED_FEEDS.includes(target)) return new Response('Flux non autorisé', { status: 403, headers: cors });

    try {
      const res = await fetch(target, {
        headers: { 'User-Agent': 'PortfolioVeilleProxy/1.0', Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
        signal: AbortSignal.timeout(10_000),
        cf: { cacheTtl: 900, cacheEverything: true }          // 15 min de cache : ménage les sites sources
      });
      if (!res.ok) return new Response('Source indisponible (' + res.status + ')', { status: 502, headers: cors });
      const body = await res.text();
      if (body.length > MAX_BYTES) return new Response('Réponse trop volumineuse', { status: 502, headers: cors });
      return new Response(body, { headers: { ...cors, 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' } });
    } catch (e) {
      return new Response('Source injoignable', { status: 502, headers: cors });
    }
  }
};
