/* =====================================================================
   RUBRIQUE « VEILLE TECHNOLOGIQUE » — lecteur RSS + analyses + ressources
   ---------------------------------------------------------------------
   Aucune dépendance. Le contenu (sources, analyses, ressources) vient de
   js/content.js (objet PORTFOLIO.veille). Ce fichier ne contient que la
   logique : il est chargé AVANT app.js, qui appelle :
       VeilleRSS.html(cfg)          -> code HTML de la rubrique
       VeilleRSS.mount(racine, cfg) -> active le lecteur (appelé après affichage)

   Récupération des articles, dans cet ordre, pour CHAQUE source :
     1. proxy personnel (cfg.rss.proxy) s'il est renseigné, sinon lecture directe ;
     2. flux de remplacement (source.urlsSecours) si le flux principal échoue ;
     3. archive locale data/veille.json (générée par scripts/update-veille.mjs).
   Les navigateurs bloquent souvent la lecture directe d'un autre site (CORS) :
   l'archive locale est alors la solution fiable, sans proxy public tiers.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------- utilitaires ------------------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isTbd(s) { return typeof s === 'string' && /^\s*À compléter/i.test(s); }
  /* texte, ou emplacement orange « À compléter » (même convention que le reste du site) */
  function t(s) {
    if (s == null || s === '') return '<span class="tbd">À compléter</span>';
    return isTbd(s) ? '<span class="tbd">' + esc(s) + '</span>' : esc(s);
  }
  function ul(arr) {
    if (!arr || !arr.length) return '<p>' + t('') + '</p>';
    return '<ul>' + arr.map(function (i) { return '<li>' + t(i) + '</li>'; }).join('') + '</ul>';
  }
  /* un champ peut être un texte ou une liste */
  function block(x) { return Array.isArray(x) ? ul(x) : '<p>' + t(x) + '</p>'; }
  function panel(title, body, cls) {
    return '<section class="panel ' + (cls || '') + '"><h2 class="panel-h"><span class="screws" aria-hidden="true"></span>' + title +
      '</h2><div class="panel-b">' + body + '</div></section>';
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  function slug(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(ts) {
    if (ts == null) return 'date inconnue';
    return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function fmtDateTime(ts) {
    var d = new Date(ts);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' à ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function $(root, sel) { return root.querySelector(sel); }

  /* ------------------------- parseur de flux (RSS 2.0 et Atom) ------------------------- */
  function child(node, local) {
    var c = node.children;
    for (var i = 0; i < c.length; i++) if (c[i].localName === local) return c[i];
    return null;
  }
  function childText(node, locals) {
    for (var i = 0; i < locals.length; i++) {
      var c = child(node, locals[i]);
      if (c && c.textContent.trim()) return c.textContent.trim();
    }
    return '';
  }
  /* HTML -> texte brut. Le HTML est analysé par DOMParser : aucun script n'est exécuté. */
  function stripHtml(html) {
    var d = new DOMParser().parseFromString(String(html || ''), 'text/html');
    Array.prototype.forEach.call(d.querySelectorAll('script,style'), function (n) { n.remove(); });
    var s =(d.body.textContent || '').replace(/\s+/g, ' ').trim();
    return s.replace(/(Cet article|L['’]article|The post)[\s\S]*?(est apparu en premier sur|appeared first on)[\s\S]*$/i, '').trim();
  }
  function truncate(s, n) {
    if (s.length <= n) return s;
    var cut = s.slice(0, n), sp = cut.lastIndexOf(' ');
    return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-–]+$/, '') + '…';
  }
  function parseFeed(text) {
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('XML invalide');
    var nodes = Array.prototype.slice.call(doc.getElementsByTagName('item'));
    if (!nodes.length) nodes = Array.prototype.slice.call(doc.getElementsByTagName('entry'));
    var out = [];
    nodes.forEach(function (n) {
      var link = '', ln = child(n, 'link');
      if (ln) link = ln.getAttribute('href') || ln.textContent.trim();
      if (!link) {                                   /* Atom : plusieurs <link>, on prend « alternate » */
        for (var i = 0; i < n.children.length; i++) {
          var c = n.children[i];
          if (c.localName === 'link' && (!c.getAttribute('rel') || c.getAttribute('rel') === 'alternate')) { link = c.getAttribute('href') || ''; break; }
        }
      }
      if (!link) { var guid = childText(n, ['guid', 'id']); if (/^https?:\/\//i.test(guid)) link = guid; }
      var title = stripHtml(childText(n, ['title']));
      link = safeUrl(link);
      if (!title || !link) return;                   /* article inutilisable : ignoré */
      var ts = Date.parse(childText(n, ['pubDate', 'published', 'updated', 'date']));
      out.push({
        title: title, link: link,
        ts: isNaN(ts) ? null : ts,
        summary: truncate(stripHtml(childText(n, ['description', 'summary', 'encoded', 'content'])), 260)
      });
    });
    if (!out.length) throw new Error('flux vide');
    return out;
  }

  /* ------------------------- catégories ------------------------- */
  /* Classement par mots-clés (titre pèse double). À égalité, l'ordre ci-dessous départage.
     Pour affiner : modifie simplement ces expressions. */
  var RULES = [
    ['Réglementation', /\bnis\s?2\b|\bnis\s?ii\b|directive|r[eè]glement|\brgpd\b|\bgdpr\b|\bloi\b|l[ée]gislat|conformit|sanction|amende|mise en demeure|cyber\s?resilience|\bcra\b|\bdora\b|d[ée]lib[ée]ration|r[ée]f[ée]rentiel|\bdpo\b|\bcnil\b|transposition|obligation/i],
    ['Vulnérabilité', /\bcve-\d|vuln[ée]rabilit|faille|zero-?day|\b0-?day\b|correctif|\bpatch|exploit|\bkev\b|\balerte\b/i],
    ['Incident', /ransomware|ran[cç]ongiciel|cyber-?attaque|piratage|fuite de donn|violation de donn|vol de donn|compromission|incident|exfiltr|d[ée]fac|ddos|hame[cç]on|phishing|attaque/i],
    ['Infrastructure', /active directory|kerberos|ldap|windows server|\bvpn\b|pare-?feu|firewall|segmentation|sauvegarde|backup|supervision|\bsiem\b|syslog|r[ée]seau|cloud|virtualis|vmware|hyper-?v|linux|\bdns\b|\bdhcp\b|\bmfa\b|\b2fa\b|multifacteur|authentification|infrastructure|serveur|identit[ée]|chiffrement|cryptograph/i]
  ];
  var NIS2 = /\bnis\s?2\b|\bnis\s?ii\b|2022\/2555/i;

  function categorize(title, summary, defaultCat) {
    var best = null, bestScore = 0, scores = {};
    RULES.forEach(function (r) {
      var sc = (r[1].test(title) ? 2 : 0) + (r[1].test(summary) ? 1 : 0);
      if (r[0] === defaultCat) sc += 1;                 /* la source oriente le choix en cas de doute */
      scores[r[0]] = sc;
      if (sc > bestScore) { best = r[0]; bestScore = sc; }   /* strictement > : l'ordre des règles départage */
    });
    if (!best || (bestScore === 1 && defaultCat && scores[defaultCat] === 1)) best = defaultCat || 'Cybersécurité';
    return best;
  }

  /* ------------------------- normalisation, doublons ------------------------- */
  function canonUrl(u) {
    try {
      var x = new URL(u);
      x.hash = '';
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'at_medium', 'at_campaign'].forEach(function (k) { x.searchParams.delete(k); });
      return x.hostname.replace(/^www\./, '') + x.pathname.replace(/\/+$/, '') + x.search;
    } catch (e) { return u; }
  }
  function canonTitle(s) { return slug(s); }

  function prepare(raw, src, cfg) {
    var now = Date.now(), maxAge = (cfg.rss.maxAgeJours || 365) * 864e5;
    var items = raw.map(function (r) {
      var ts = r.ts != null ? r.ts : (r.date ? Date.parse(r.date) : null);
      if (ts != null && isNaN(ts)) ts = null;
      var cat = categorize(r.title, r.summary || '', src.categorie);
      return {
        title: r.title, link: r.link, ts: ts, summary: r.summary || '',
        src: src.id, srcName: src.nom, cat: cat,
        th: cat === 'Réglementation' ? 'Juridique' : 'Technique',
        nis2: NIS2.test(r.title + ' ' + (r.summary || '')), also: []
      };
    }).filter(function (it) { return it.ts == null || now - it.ts <= maxAge; });
    items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return items.slice(0, cfg.rss.maxParSource || 30);
  }

  /* Un même article peut venir de plusieurs sources (même lien ou même titre) :
     on garde la première occurrence (ordre des sources dans content.js) et on note les autres dans « also ». */
  function dedupe(items) {
    var byLink = {}, byTitle = {}, out = [];
    items.forEach(function (it) {
      var lk = canonUrl(it.link), tk = canonTitle(it.title), first = byLink[lk] || byTitle[tk];
      if (first) {
        if (first.src !== it.src && first.also.indexOf(it.srcName) < 0) first.also.push(it.srcName);
        if (!first.summary && it.summary) first.summary = it.summary;
        if (first.ts == null && it.ts != null) first.ts = it.ts;
        return;
      }
      byLink[lk] = it; byTitle[tk] = it; out.push(it);
    });
    return out;
  }

  /* ------------------------- réseau ------------------------- */
  function fetchText(url, ms) {
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, credentials: 'omit', redirect: 'follow',
      headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (txt) {
        if (timer) clearTimeout(timer);
        if (txt.length > 3e6) throw new Error('réponse trop volumineuse');
        return txt;
      }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function errMsg(e) {
    if (e && e.name === 'AbortError') return 'délai dépassé';
    if (e instanceof TypeError) return location.protocol === 'file:' ? 'lecture impossible depuis un fichier local (ouvrir le site via http://)' : 'bloqué par le navigateur (CORS) ou hors ligne';
    return e && e.message ? e.message : 'erreur inconnue';
  }
  function tryUrl(url, cfg) {
    var ms = (cfg.rss.delaiMaxSecondes || 12) * 1000, proxy = (cfg.rss.proxy || '').trim();
    var direct = function () { return fetchText(url, ms).then(parseFeed); };
    if (!proxy) return direct();
    var p = proxy + (proxy.indexOf('?') > -1 ? '&' : '?') + 'url=' + encodeURIComponent(url);
    return fetchText(p, ms).then(parseFeed).catch(direct);
  }
  function loadSource(src, cfg, snap) {
    var urls = [src.url].concat(src.urlsSecours || []).filter(Boolean), errors = [], chain = Promise.resolve(null);
    urls.forEach(function (u, i) {
      chain = chain.then(function (res) {
        if (res) return res;
        return tryUrl(u, cfg).then(function (items) { return { items: items, url: u, fallback: i > 0 }; },
          function (e) { errors.push(errMsg(e)); return null; });
      });
    });
    return chain.then(function (res) {
      if (res) return { state: 'live', items: res.items, fallback: res.fallback };
      var arch = ((snap && snap.items) || []).filter(function (i) { return i.source === src.id; }).map(function (i) {
        return { title: i.title, link: i.link, date: i.date, summary: i.summary };
      });
      if (arch.length) return { state: 'archive', items: arch, message: errors[0], at: snap.generatedAt };
      return { state: 'error', items: [], message: errors[0] || 'erreur inconnue' };
    });
  }
  function loadSnapshot(cfg) {
    if (!cfg.rss.snapshot) return Promise.resolve(null);
    return fetch(cfg.rss.snapshot + '?t=' + Math.floor(Date.now() / 6e5), { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && Array.isArray(j.items) ? j : null; })
      .catch(function () { return null; });
  }

  /* ------------------------- état ------------------------- */
  var S = null;   /* état de la page ouverte : { cfg, root, items, status, filters, … } */
  /* Archive « à jour » : générée par le workflow GitHub Actions il y a moins de rss.archiveMaxHeures (6 h par défaut).
     Tant qu'elle l'est, la lecture via l'archive est un fonctionnement normal et non une alerte. */
  function snapFresh() {
    var t = S && S.snapAt ? Date.parse(S.snapAt) : NaN, max = ((S && S.cfg.rss.archiveMaxHeures) || 6) * 36e5;
    return isFinite(t) && Date.now() - t <= max;
  }
  var timer = null, CACHE = 'veille:v2';

  function activeSources(cfg) { return (cfg.sources || []).filter(function (s) { return s.actif !== false; }); }

  function refresh(force) {
    var st = S; if (!st || st.loading) return;
    var tok = ++st.tok; st.loading = true; paintStatus();
    loadSnapshot(st.cfg).then(function (snap) {
      return Promise.all(activeSources(st.cfg).map(function (src) {
        return loadSource(src, st.cfg, snap).then(function (r) { return { src: src, r: r }; });
      })).then(function (results) { return { snap: snap, results: results }; });
    }).then(function (all) {
      if (S !== st || tok !== st.tok) return;
      var merged = [], status = {};
      all.results.forEach(function (x) {
        status[x.src.id] = { state: x.r.state, n: 0, message: x.r.message || '', fallback: !!x.r.fallback, at: x.r.at || null };
        merged = merged.concat(prepare(x.r.items, x.src, st.cfg));
      });
      st.items = dedupe(merged);
      st.items.forEach(function (it) { if (status[it.src]) status[it.src].n++; });
      st.status = status; st.loaded = true; st.loading = false; st.at = Date.now(); st.snapAt = all.snap ? all.snap.generatedAt : null;
      try { sessionStorage.setItem(CACHE, JSON.stringify({ t: st.at, items: st.items, status: status, snapAt: st.snapAt })); } catch (e) { /* stockage indisponible */ }
      paintAll();
    }).catch(function () {
      if (S !== st) return;
      st.loading = false; st.loaded = true; st.fatal = true; paintAll();
    });
  }

  /* ------------------------- rendu : squelette ------------------------- */
  function presentationHtml(v) {
    var per = v.perimetre || {};
    return '<div class="vprob"><p class="vkicker">Problématique</p><p class="vprob-t">« ' + t(v.problematique) + ' »</p></div>' +
      '<div class="cols">' +
      '<div class="vbox"><h3 class="vbox-t">Thématique</h3><p><b>' + t(v.sujet) + '</b></p><p>' + t(v.presentation) + '</p></div>' +
      '<div class="vbox"><h3 class="vbox-t">Objectifs de la veille</h3>' + ul(v.objectifs) + '</div>' +
      '<div class="vbox"><h3 class="vbox-t">Méthodes et outils</h3>' + ul(v.methodes) + '</div></div>' +
      '<div class="cols">' +
      '<div class="vbox vbox-tech"><h3 class="vbox-t">Périmètre technique</h3>' + ul(per.technique) + '</div>' +
      '<div class="vbox vbox-jur"><h3 class="vbox-t">Périmètre juridique</h3>' + ul(per.juridique) + '</div></div>';
  }

  function feedHtml(cfg) {
    var cats = ['Toutes'].concat(cfg.categories || []);
    var chips = cats.map(function (c, i) {
      return '<button type="button" class="chip" data-vcat="' + (i ? esc(c) : '') + '" aria-pressed="' + (i === 0) + '">' + esc(c) + ' <span class="vn" data-vcount="' + (i ? esc(c) : '') + '"></span></button>';
    }).join('');
    var srcOpts = '<option value="">Toutes les sources</option>' + activeSources(cfg).map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nom) + '</option>'; }).join('');
    return '<div class="vtools">' +
      '<div class="vfield vfield-q"><label for="vQ">Recherche</label><input id="vQ" type="search" placeholder="Mots-clés (ex. NIS 2, ransomware, Active Directory)…" autocomplete="off"></div>' +
      '<div class="vfield"><label for="vSrc">Source</label><select id="vSrc">' + srcOpts + '</select></div>' +
      '<div class="vfield"><label for="vTh">Thématique</label><select id="vTh"><option value="">Technique + juridique</option><option value="Technique">Technique</option><option value="Juridique">Juridique</option><option value="nis2">Cite explicitement NIS 2</option></select></div>' +
      '<div class="vfield"><label for="vSort">Tri</label><select id="vSort"><option value="desc">Plus récents d\'abord</option><option value="asc">Plus anciens d\'abord</option></select></div>' +
      '<button type="button" class="btn vrefresh" data-vrefresh>↻ Actualiser</button></div>' +
      '<div class="chips" role="group" aria-label="Filtrer par catégorie">' + chips + '</div>' +
      '<p class="hint" id="vStatus" role="status" aria-live="polite">Chargement des flux…</p>' +
      '<div id="vError" class="vmsg" role="alert" hidden></div>' +
      '<div class="vgrid" id="vList"></div>' +
      '<p class="tbd" id="vNone" hidden>Aucune actualité ne correspond à ces filtres.</p>' +
      '<p class="vmore-w"><button type="button" class="btn" data-vmore hidden>Afficher plus d\'actualités</button></p>';
  }

  function analysesHtml(v) {
    var list = (v.analyses || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    if (!list.length) return '<p class="tbd">Aucune analyse pour le moment — ajoute un bloc dans veille.analyses (content.js).</p>';
    return '<p class="hint">Mes analyses sont rédigées dans <code>content.js</code> : l\'actualisation du flux RSS ne les modifie jamais.</p>' +
      list.map(function (a, i) {
        var u = safeUrl(a.url);
        return '<details class="fiche vanalyse"' + (i === 0 ? ' open' : '') + '><summary><span class="d">' + t(a.date) + '</span>' +
          (a.brouillon ? '<span class="tag o" title="Analyse de départ à relire et reformuler">Brouillon à relire</span>' : '') +
          '<span class="sum-title">' + t(a.titre) + '</span></summary><div class="body"><div class="va-grid">' +
          '<section><h4>Contexte</h4>' + block(a.contexte) + '</section>' +
          '<section><h4>Information principale</h4>' + block(a.information) + '</section>' +
          '<section class="va-tech"><h4>Enjeux techniques</h4>' + block(a.enjeuxTechniques) + '</section>' +
          '<section class="va-jur"><h4>Enjeux juridiques</h4>' + block(a.enjeuxJuridiques) + '</section>' +
          '<section><h4>Conséquences pour une entreprise</h4>' + block(a.consequences) + '</section>' +
          '<section class="va-reco"><h4>Solutions et recommandations</h4>' + block(a.recommandations) + '</section></div>' +
          '<p class="va-foot">' + (a.source ? '<small>Source : ' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + t(a.source) + '</a>' : t(a.source)) + '</small> ' : '') +
          (a.tags || []).map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</p></div></details>';
      }).join('');
  }

  function ressourcesHtml(v) {
    return '<div class="vres-grid">' + (v.ressources || []).map(function (r) {
      return '<article class="vres"><h3>' + t(r.nom) + '</h3><p><span class="tag c">' + t(r.type) + '</span></p><p>' + t(r.role) + '</p><p class="vres-l">' +
        (r.liens || []).filter(function (l) { return safeUrl(l.url); }).map(function (l) {
          return '<a class="btn" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + ' ↗</a>';
        }).join('') + '</p></article>';
    }).join('') + '</div>';
  }

  function html(cfg) {
    cfg = cfg || {};
    return '<div id="veilleApp">' +
      panel('Présentation de la veille', presentationHtml(cfg)) +
      panel('Indicateurs de veille', '<div id="vInd"><p class="hint">Calcul en cours…</p></div>') +
      panel('Actualités en temps réel', feedHtml(cfg)) +
      panel('Analyses et synthèses', analysesHtml(cfg)) +
      panel('Ressources réglementaires', ressourcesHtml(cfg)) + '</div>';
  }

  /* ------------------------- rendu : mise à jour ------------------------- */
  var CAT_COLOR = { 'Réglementation': 'regl', 'Vulnérabilité': 'vuln', 'Incident': 'inc', 'Infrastructure': 'infra', 'Cybersécurité': 'cyber' };

  function visibleItems() {
    var f = S.filters, q = slug(f.q).replace(/-/g, ' ');
    var out = S.items.filter(function (it) {
      if (f.cat && it.cat !== f.cat) return false;
      if (f.src && it.src !== f.src && it.also.indexOf(srcName(f.src)) < 0) return false;
      if (f.th === 'nis2' ? !it.nis2 : (f.th && it.th !== f.th)) return false;
      if (q) {
        var hay = slug(it.title + ' ' + it.summary + ' ' + it.srcName).replace(/-/g, ' ');
        return q.split(' ').every(function (w) { return hay.indexOf(w) > -1; });
      }
      return true;
    });
    out.sort(function (a, b) {
      if (a.ts == null && b.ts == null) return 0;
      if (a.ts == null) return 1;
      if (b.ts == null) return -1;
      return f.sort === 'asc' ? a.ts - b.ts : b.ts - a.ts;
    });
    return out;
  }
  function srcName(id) { var s = (S.cfg.sources || []).filter(function (x) { return x.id === id; })[0]; return s ? s.nom : id; }

  function paintAll() { paintIndicators(); paintCounts(); paintList(); paintStatus(); }

  function paintStatus() {
    if (!S) return;
    var el = $(S.root, '#vStatus'), btn = $(S.root, '[data-vrefresh]'), err = $(S.root, '#vError');
    if (btn) { btn.disabled = S.loading; btn.textContent = S.loading ? '… Actualisation' : '↻ Actualiser'; }
    if (!el) return;
    if (S.loading && !S.loaded) { el.textContent = 'Chargement des flux…'; return; }
    if (S.loading) { el.textContent = 'Actualisation en cours…'; return; }
    var n = S.items.length, shown = visibleItems().length, next = new Date(S.at + (S.cfg.rss.intervalleMinutes || 30) * 6e4);
    el.textContent = shown + ' actualité' + (shown > 1 ? 's' : '') + ' affichée' + (shown > 1 ? 's' : '') + ' sur ' + n + ' · actualisé le ' + fmtDateTime(S.at) +
      ' · prochaine actualisation automatique vers ' + pad(next.getHours()) + ':' + pad(next.getMinutes());
    /* message d'erreur explicatif */
    var bad = [], arch = [];
    activeSources(S.cfg).forEach(function (s) {
      var x = S.status[s.id]; if (!x) return;
      if (x.state === 'error') bad.push('<li><b>' + esc(s.nom) + '</b> : ' + esc(x.message) + '</li>');
      else if (x.state === 'archive') arch.push(esc(s.nom));
    });
    var html = '';
    if (S.fatal) html += '<p><b>Le chargement a échoué.</b> Recharge la page ou réessaie avec « Actualiser ».</p>';
    if (bad.length) html += '<p><b>Sources illisibles pour le moment :</b></p><ul>' + bad.join('') + '</ul>';
    var calm = !!arch.length && !bad.length && !S.fatal && snapFresh();   /* archive récente et aucune erreur : simple information */
    if (calm) {
      html += '<p><b>Veille alimentée par l\'archive automatique</b>, actualisée par GitHub Actions. Dernière mise à jour : ' + fmtDateTime(Date.parse(S.snapAt)) + '.</p>' +
        '<p class="vhelp">Les sites officiels n\'autorisent pas la lecture directe de leurs flux depuis un autre site (règle CORS) : une tâche planifiée les récupère côté serveur et enregistre les articles dans <code>data/veille.json</code>.</p>';
    } else {
      if (arch.length) html += '<p>Lecture en direct impossible pour : ' + arch.join(', ') + '. Ces articles viennent de l\'archive locale' +
        (S.snapAt ? ' du ' + fmtDateTime(Date.parse(S.snapAt)) + (snapFresh() ? '' : ' (plus ancienne que ' + (S.cfg.rss.archiveMaxHeures || 6) + ' h : vérifie que le workflow GitHub Actions s\'exécute bien)') : '') + '.</p>';
      if (bad.length || arch.length) {
        html += '<p class="vhelp">Pourquoi ? Les sites officiels n\'autorisent pas toujours la lecture de leur flux depuis un autre site (règle CORS) ; la source peut aussi être en panne, ou la page ouverte hors connexion. ' +
          'Solutions : activer l\'archive automatique (<code>scripts/update-veille.mjs</code>) ou renseigner un proxy personnel (<code>veille.rss.proxy</code>) — voir le README.</p>';
      }
    }
    err.className = 'vmsg' + (calm ? ' vok' : ''); err.setAttribute('role', calm ? 'status' : 'alert');
    err.hidden = !html; err.innerHTML = html;
  }

  function paintCounts() {
    qa(S.root, '[data-vcount]').forEach(function (el) {
      var c = el.getAttribute('data-vcount');
      el.textContent = S.loaded ? S.items.filter(function (it) { return !c || it.cat === c; }).length : '';
    });
  }

  function qa(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  function paintList() {
    var list = $(S.root, '#vList'), none = $(S.root, '#vNone'), more = $(S.root, '[data-vmore]');
    if (!list) return;
    if (!S.loaded) { list.innerHTML = ''; return; }
    var all = visibleItems(), shown = all.slice(0, S.limit);
    list.innerHTML = shown.map(function (it) {
      return '<article class="vcard vc-' + (CAT_COLOR[it.cat] || 'cyber') + '"><header class="vcard-h"><span class="tag c">' + esc(it.srcName) + '</span>' +
        '<span class="tag vcat">' + esc(it.cat) + '</span>' + (it.nis2 ? '<span class="tag o">NIS 2</span>' : '') +
        '<time class="vdate"' + (it.ts != null ? ' datetime="' + new Date(it.ts).toISOString() + '"' : '') + '>' + esc(fmtDate(it.ts)) + '</time></header>' +
        '<h3>' + esc(it.title) + '</h3>' + (it.summary ? '<p class="vsum">' + esc(it.summary) + '</p>' : '') +
        '<footer class="vcard-f"><a class="btn" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer">Lire l\'article ↗</a>' +
        (it.also.length ? '<small>Également relayé par : ' + it.also.map(esc).join(', ') + '</small>' : '') + '</footer></article>';
    }).join('');
    none.hidden = all.length > 0 || S.loading;
    if (!all.length && !S.items.length) none.textContent = 'Aucune actualité n\'a pu être récupérée — voir le message d\'explication ci-dessus.';
    else none.textContent = 'Aucune actualité ne correspond à ces filtres.';
    more.hidden = all.length <= shown.length;
    if (!more.hidden) more.textContent = 'Afficher plus d\'actualités (' + (all.length - shown.length) + ' restantes)';
  }

  /* Indicateurs : uniquement calculés depuis les articles réellement chargés */
  function paintIndicators() {
    var el = $(S.root, '#vInd'); if (!el) return;
    var cfg = S.cfg, srcs = activeSources(cfg), items = S.items, ok = 0, live = 0, arch = 0, ko = 0;
    srcs.forEach(function (s) { var x = S.status[s.id]; if (!x) return; if (x.state === 'live') { live++; ok++; } else if (x.state === 'archive') { arch++; ok++; } else ko++; });
    var latest = items.reduce(function (m, it) { return it.ts != null && it.ts > m ? it.ts : m; }, 0);
    var fresh = snapFresh();
    var mode = !S.loaded ? '' : (live && !arch ? 'lecture en direct' : (arch && !live ? (fresh ? 'archive automatique' : 'archive locale') : (live && arch ? 'direct + archive' : 'aucune donnée')));
    var tile = function (label, val, sub) { return '<div class="vtile"><span class="vtile-l">' + label + '</span><b class="vtile-v">' + val + '</b><span class="vtile-s">' + (sub || '&nbsp;') + '</span></div>'; };
    var dash = '—';
    var tiles = '<div class="vtiles">' +
      tile('Actualités récupérées', S.loaded ? items.length : dash, S.loaded ? 'après suppression des doublons' : 'chargement…') +
      tile('Dernière actualisation', S.loaded ? fmtDateTime(S.at) : dash, mode) +
      tile('Sources surveillées', S.loaded ? ok + ' / ' + srcs.length : srcs.length, S.loaded ? live + ' en direct · ' + arch + (fresh ? ' archive à jour' : ' archive') + ' · ' + ko + ' en erreur' : 'sources actives') +
      tile('Article le plus récent', latest ? fmtDate(latest) : dash, S.loaded && S.snapAt && arch ? 'archive du ' + fmtDateTime(Date.parse(S.snapAt)) : '') + '</div>';
    var max = 0, counts = {};
    (cfg.categories || []).forEach(function (c) { counts[c] = items.filter(function (it) { return it.cat === c; }).length; if (counts[c] > max) max = counts[c]; });
    var bars = '<div class="vbars" role="list">' + (cfg.categories || []).map(function (c) {
      var n = counts[c], w = max ? Math.round(n / max * 100) : 0;
      return '<div class="vbar vc-' + (CAT_COLOR[c] || 'cyber') + '" role="listitem"><span>' + esc(c) + '</span><span class="vbar-t"><i style="width:' + w + '%"></i></span><b>' + (S.loaded ? n : dash) + '</b></div>';
    }).join('') + '</div>';
    var rows = srcs.map(function (s) {
      var x = S.status[s.id], okArch = !!x && x.state === 'archive' && fresh;
      var label = !x ? '…' : x.state === 'live' ? 'En direct' + (x.fallback ? ' (flux de remplacement)' : '') : x.state === 'archive' ? (okArch ? 'Archive à jour' : 'Archive') : 'Erreur';
      var cls = !x ? '' : x.state === 'live' || okArch ? 'st-green' : x.state === 'archive' ? 'st-orange' : 'st-red';
      var dot = !x ? '' : x.state === 'live' || okArch ? 'green' : x.state === 'archive' ? 'orange' : 'red';
      var sub = okArch ? 'archive du ' + fmtDateTime(Date.parse(S.snapAt)) : (x && x.message ? x.message : '');
      return '<tr><td><a href="' + esc(s.site || s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.nom) + '</a><br><small>' + esc(s.type || '') + '</small></td>' +
        '<td>' + (dot ? '<span class="led-dot ' + dot + '"></span> ' : '') + '<span class="' + cls + '">' + label + '</span>' + (sub ? '<br><small>' + esc(sub) + '</small>' : '') + '</td>' +
        '<td class="vnum">' + (x ? x.n : dash) + '</td></tr>';
    }).join('');
    el.innerHTML = tiles + '<div class="cols"><div><h3>Articles par catégorie</h3>' + bars + '</div>' +
      '<div><h3>État des sources</h3><div class="table-wrap"><table class="grid vsrc"><thead><tr><th>Source</th><th>État</th><th>Articles</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  }

  /* ------------------------- activation ------------------------- */
  function mount(root, cfg) {
    if (timer) { clearInterval(timer); timer = null; }
    root = root || document.getElementById('veilleApp'); if (!root) return;
    cfg = cfg || {}; cfg.rss = cfg.rss || {};
    S = { cfg: cfg, root: root, items: [], status: {}, loaded: false, loading: false, fatal: false, at: 0, snapAt: null, tok: 0, limit: 12,
      filters: { cat: '', src: '', th: '', q: '', sort: 'desc' } };
    paintIndicators();

    var qt = null;
    root.addEventListener('input', function (e) {
      if (e.target.id !== 'vQ') return;
      clearTimeout(qt); qt = setTimeout(function () { S.filters.q = e.target.value; S.limit = 12; paintList(); paintStatus(); }, 150);
    });
    root.addEventListener('change', function (e) {
      var m = { vSrc: 'src', vTh: 'th', vSort: 'sort' }[e.target.id];
      if (m) { S.filters[m] = e.target.value; S.limit = 12; paintList(); paintStatus(); }
    });
    root.addEventListener('click', function (e) {
      var c = e.target.closest('[data-vcat]');
      if (c) {
        qa(root, '[data-vcat]').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        S.filters.cat = c.getAttribute('data-vcat'); S.limit = 12; paintList(); paintStatus(); return;
      }
      if (e.target.closest('[data-vrefresh]')) { refresh(true); return; }
      if (e.target.closest('[data-vmore]')) { S.limit += 12; paintList(); }
    });

    /* cache de session : évite de re-télécharger à chaque changement de rubrique */
    var cached = null, every = (cfg.rss.intervalleMinutes || 30) * 6e4;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE)); } catch (e) { cached = null; }
    if (cached && cached.items && Date.now() - cached.t < every) {
      S.items = cached.items; S.status = cached.status || {}; S.at = cached.t; S.snapAt = cached.snapAt || null; S.loaded = true;
      paintAll();
    } else { paintStatus(); refresh(false); }

    /* actualisation automatique : s'arrête toute seule quand on quitte la rubrique */
    timer = setInterval(function () {
      if (!document.body.contains(root)) { clearInterval(timer); timer = null; if (S && S.root === root) S = null; return; }
      if (!document.hidden) refresh(false);
    }, every);
  }

  globalThis.VeilleRSS = { html: html, mount: mount, _t: { parseFeed: parseFeed, categorize: categorize, dedupe: dedupe, canonUrl: canonUrl } };
})();
