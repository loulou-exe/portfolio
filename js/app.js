/* =====================================================================
   Application du portfolio : topologie SVG, routeur par hash, rubriques.
   Aucune dépendance. Le contenu vient de js/content.js.
   ===================================================================== */
(function () {
  'use strict';
  var D = globalThis.PORTFOLIO || {};

  /* ------------------------- utilitaires ------------------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isTbd(s) { return typeof s === 'string' && /^\s*À compléter/i.test(s); }
  function t(s, fb) {
    if (s == null || s === '') return '<span class="tbd">' + esc(fb || 'À compléter') + '</span>';
    return isTbd(s) ? '<span class="tbd">' + esc(s) + '</span>' : esc(s);
  }
  function ul(arr) {
    if (!arr || !arr.length) return '<p>' + t('') + '</p>';
    return '<ul>' + arr.map(function (i) { return '<li>' + t(i) + '</li>'; }).join('') + '</ul>';
  }
  function tags(arr, cls) {
    if (!arr || !arr.length) return '<span class="tbd">À compléter</span>';
    return arr.map(function (x) { return '<span class="tag ' + (cls || '') + '">' + t(x) + '</span>'; }).join('');
  }
  function real(a) { return (a || []).filter(function (x) { return x.statut !== 'a-completer'; }); }
  function byId(a, id) { return (a || []).filter(function (x) { return x.id === id; })[0]; }
  function enc(s) { return encodeURIComponent(s); }
  function img(src, cap, label) {
    if (src) return '<figure><img src="' + esc(src) + '" alt="' + esc(cap || label || '') + '" loading="lazy"><figcaption>' + esc(cap || '') + '</figcaption></figure>';
    return '<figure><div class="ph">Emplacement — ' + esc(label || 'image') + '<br>' + (cap ? t(cap) : '') + '<br>(renseigner le chemin dans content.js)</div></figure>';
  }
  function fileBtn(path, label) {
    if (path) return '<a class="btn" href="' + esc(path) + '" target="_blank" rel="noopener">' + esc(label) + '</a>';
    return '<span class="btn disabled" aria-disabled="true">' + esc(label) + ' — fichier à ajouter</span>';
  }
  function panel(title, body, cls) {
    return '<section class="panel ' + (cls || '') + '"><h2 class="panel-h">' + title +
      '</h2><div class="panel-b">' + body + '</div></section>';
  }
  function scan(o, acc) {
    acc = acc || { tbd: 0, total: 0 };
    if (o == null) return acc;
    if (typeof o === 'string') { if (o.trim()) { acc.total++; if (isTbd(o)) acc.tbd++; } }
    else if (Array.isArray(o)) o.forEach(function (x) { scan(x, acc); });
    else if (typeof o === 'object') Object.keys(o).forEach(function (k) {
      if (k === 'statut') { if (o[k] === 'a-completer') { acc.tbd++; acc.total++; } return; }
      scan(o[k], acc);
    });
    return acc;
  }


  /* ------------------------- helpers interactifs ------------------------- */
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function g(id) { return document.getElementById(id); }
  function setH(el, key, on) { el.dataset[key] = on ? '1' : ''; el.hidden = !!(el.dataset.hc || el.dataset.hq); }
  function recount(sel, msgId) {
    var n = qa(sel).filter(function (e) { return !e.hidden; }).length, m = g(msgId);
    if (m) m.hidden = n > 0;
    return n;
  }
  function tabs(id, items) {
    return '<div class="tabs" role="tablist" data-tabs="' + id + '">' + items.map(function (it, i) {
      return '<button type="button" class="tab" role="tab" id="tb-' + id + '-t' + i + '" aria-selected="' + (i === 0) + '" aria-controls="tb-' + id + '-p' + i + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + it.label + '</button>';
    }).join('') + '</div>' + items.map(function (it, i) {
      return '<div role="tabpanel" id="tb-' + id + '-p' + i + '" aria-labelledby="tb-' + id + '-t' + i + '"' + (i ? ' hidden' : '') + '>' + it.html + '</div>';
    }).join('');
  }
  function searchBox(items, msg, label) {
    return '<input class="search" type="search" placeholder="' + esc(label) + '" aria-label="' + esc(label) + '" data-search="' + esc(items) + '" data-msg="' + esc(msg) + '">';
  }
  function proofsFor(code) {
    var has = function (x) { return (x.competences || []).indexOf(code) > -1; };
    return { p: real(D.projets).filter(has), t: real((D.formation || {}).travauxPratiques).filter(has), m: real(D.missions).filter(has), d: real(D.docs).filter(has), ex: ((D.competences || {}).preuves || {})[code] || [] };
  }

  /* ------------------------- rubriques ------------------------- */
  /* Chaque équipement de la topologie reste une « rubrique » (LED, console, supervision) ;
     `page` + `anchor` donnent sa destination : une page regroupée et l'encart précis à atteindre. */
  var SECTIONS = [
    { id: 'apropos', slug: 'presentation', page: 'cv', anchor: '', label: 'Présentation', host: 'SRV-PRINCIPAL', device: 'Serveur principal', desc: 'Présentation, motivations et objectifs.' },
    { id: 'cv', slug: 'cv', page: 'cv', anchor: '', label: 'CV', host: 'PC-CLIENT01', device: 'Poste client', desc: 'Curriculum vitae : formation, expériences, compétences.' },
    { id: 'formation', slug: 'formation', page: 'formation-alternance', anchor: 'formation', label: 'Formation', host: 'SW-CORE', device: 'Switch principal', desc: 'BTS SIO option SISR : contenu, technologies, travaux pratiques.' },
    { id: 'alternance', slug: 'alternance', page: 'formation-alternance', anchor: 'alternance', label: 'Alternance', host: 'FW-01', device: 'Pare-feu', desc: "L'entreprise d'accueil, l'environnement technique, les problèmes résolus." },
    { id: 'projets', slug: 'projets', page: 'realisations-projets', anchor: 'projets', label: 'Projets', host: 'SRV-WEB01', device: 'Serveur Web (DMZ)', desc: 'Dossiers techniques et projet fil rouge.' },
    { id: 'realisations', slug: 'realisations', page: 'realisations-projets', anchor: 'realisations', label: 'Réalisations', host: 'SRV-BACKUP', device: 'Serveur de sauvegarde', desc: 'Fiches techniques des missions et situations professionnelles.' },
    { id: 'docs', slug: 'documentation', page: 'realisations-projets', anchor: 'documentation', label: 'Documentation', host: 'NAS-01', device: 'NAS', desc: 'Procédures, tutoriels et documentations techniques.' },
    { id: 'competences', slug: 'tableau-e5', page: 'formation-alternance', anchor: 'e5', label: 'Tableau E5', host: 'SRV-AD01', device: 'Serveur AD / DNS / DHCP', desc: 'Tableau de synthèse des compétences E5 : matrice du référentiel et preuves associées.' },
    { id: 'veille', slug: 'veille', page: 'veille', anchor: '', label: 'Veille', host: 'SRV-SUPERV', device: 'Serveur de supervision', desc: 'Veille NIS 2 : flux RSS en direct, analyses et ressources réglementaires.' },
    { id: 'contact', slug: 'contact', page: 'contact', anchor: '', label: 'Contact', host: 'RTR-01', device: 'Routeur / passerelle', desc: 'Coordonnées, LinkedIn, formulaire de contact et CV.' }
  ];
  /* Pages de la navigation principale (les pages regroupées portent plusieurs rubriques) */
  var PAGES = {
    'cv': 'CV', 'formation-alternance': 'Formation & Alternance',
    'realisations-projets': 'Réalisations & Projets', 'veille': 'Veille', 'contact': 'Contact'
  };
  var NAV = ['', 'cv', 'formation-alternance', 'realisations-projets', 'veille', 'contact'];
  var MULTI = { 'formation-alternance': 1, 'realisations-projets': 1 };
  function routeOf(s) { return '#/' + s.page + (s.anchor ? '/' + s.anchor : ''); }
  /* Anciennes adresses (liens existants, favoris) -> nouvelles pages + encart. Retourne null si rien à rediriger. */
  var LEGACY = { 'a-propos': ['cv', ''], formation: ['formation-alternance', 'formation'], alternance: ['formation-alternance', 'alternance'], competences: ['formation-alternance', 'e5'],
    'tableau-e5': ['formation-alternance', 'e5'], realisations: ['realisations-projets', 'realisations'], projets: ['realisations-projets', 'projets'], documentation: ['realisations-projets', 'documentation'] };
  function canonical(hash) {
    var r = parse(hash), L = LEGACY[r.name];
    if (!L) return null;
    if ((r.name === 'projets' || r.name === 'documentation') && r.param) return null;   /* fiche détaillée : on garde l'adresse */
    if (!L[1]) return '#/' + L[0];
    return '#/' + L[0] + '/' + enc(r.name === 'formation' && r.param ? r.param : L[1]);   /* #/formation/tp-ec1 -> ancre du TP */
  }
  function sec(id) { return SECTIONS.filter(function (s) { return s.id === id; })[0]; }

  var LEVELS = ['Non évalué', 'Découverte', 'Application guidée', 'Autonomie', 'Maîtrise'];

  function allCompetences() {
    var out = [];
    ((D.referentiel || {}).blocs || []).forEach(function (b) { b.competences.forEach(function (c) { out.push(c); }); });
    return out;
  }

  /* État (LED) d'une rubrique, calculé depuis le contenu réel */
  function statusOf(id) {
    var data, n;
    switch (id) {
      case 'apropos': data = D.apropos; break;
      case 'cv': data = D.cv; break;
      case 'formation': data = D.formation; break;
      case 'projets': data = D.projets; break;
      case 'alternance': data = D.alternance; break;
      case 'realisations': data = D.missions; break;
      case 'veille': data = D.veille; break;
      case 'docs': data = D.docs; break;
      case 'competences': {
        var all = allCompetences();
        var done = all.filter(function (c) { return ((D.competences || {}).niveaux || {})[c.id] > 0; }).length;
        if (!done) return { level: 'red', label: 'VIDE' };
        return done === all.length ? { level: 'green', label: 'COMPLET' } : { level: 'orange', label: 'À COMPLÉTER' };
      }
      case 'contact': {
        var c = D.contact || {};
        return (c.formEndpoint || c.email) ? { level: 'green', label: 'COMPLET' } : { level: 'red', label: 'VIDE' };
      }
    }
    var s = scan(data);
    if (id === 'veille' && ((D.veille || {}).analyses || []).some(function (a) { return a.brouillon; })) s.tbd++;   /* analyse de départ à relire */
    if (!s.total) return { level: 'red', label: 'VIDE' };
    return s.tbd ? { level: 'orange', label: 'À COMPLÉTER' } : { level: 'green', label: 'COMPLET' };
  }

  /* ------------------------- topologie ------------------------- */
  var NODES = [
    { id: 'apropos',      type: 'server',   x: 100,  y: 160, w: 150, h: 70, lab: 'top' },
    { id: 'cv',           type: 'pc',       x: 210,  y: 480, w: 110, h: 64, lab: 'bottom' },
    { id: 'formation',    type: 'switch',   x: 320,  y: 160, w: 230, h: 44, lab: 'top' },
    { id: 'alternance',   type: 'firewall', x: 430,  y: 480, w: 130, h: 46, lab: 'top' },
    { id: 'projets',      type: 'server',   x: 540,  y: 160, w: 150, h: 70, lab: 'top' },
    { id: 'realisations', type: 'server',   x: 650,  y: 480, w: 150, h: 70, lab: 'bottom' },
    { id: 'docs',         type: 'nas',      x: 760,  y: 160, w: 150, h: 70, lab: 'top' },
    { id: 'competences',  type: 'server',   x: 870,  y: 480, w: 150, h: 70, lab: 'bottom' },
    { id: 'veille',       type: 'server',   x: 980,  y: 160, w: 150, h: 70, lab: 'top' },
    { id: 'contact',      type: 'router',   x: 1090, y: 480, w: 130, h: 46, lab: 'top' },
    { id: null, type: 'cloud', x: 1260, y: 480, w: 120, h: 80, host: 'INTERNET', name: 'WAN', lab: 'bottom' }
  ];
  /* Chaîne logique : Internet -> routeur -> pare-feu -> switch -> serveurs ; la DMZ part du pare-feu. */
  var WIRES = [
    ['M100,320 H980', ''],
    ['M100,320 V195', ''], ['M210,320 V450', ''], ['M320,320 V182', ''],
    ['M650,320 V445', ''], ['M760,320 V195', ''], ['M870,320 V445', ''], ['M980,320 V195', ''],
    ['M359,480 H320 V320', ''],
    ['M470,457 V250 H540 V195', 'dmz'],
    ['M1090,503 V590 H430 V503', 'wan'],
    ['M1161,480 H1200', 'wan']
  ];
  var PACKETS = [
    ['M1200,480 H1161', 1.4, 0], ['M1090,503 V590 H430 V503', 6, 0.5], ['M359,480 H320 V320', 2.4, 1],
    ['M320,320 H980', 6, 1.5], ['M470,457 V250 H540 V195', 3, 0.8], ['M760,320 V195', 2.4, 1.5], ['M870,445 V320', 3, 0.3]
  ];

  function ledEl(x, y, color, blink) {
    return '<circle class="led ' + color + (blink ? ' blink' : '') + '" cx="' + x + '" cy="' + y + '" r="2.6"/>';
  }
  function unit(w, h) {
    var x = -w / 2, y = -h / 2;
    return '<rect class="body" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2"/>' +
      '<rect class="ear" x="' + (x - 6) + '" y="' + y + '" width="6" height="' + h + '"/><rect class="ear" x="' + (-x) + '" y="' + y + '" width="6" height="' + h + '"/>' +
      '<circle cx="' + (x - 3) + '" cy="' + (y + 6) + '" r="1.4" class="screw"/><circle cx="' + (-x + 3) + '" cy="' + (y + 6) + '" r="1.4" class="screw"/>' +
      '<circle cx="' + (x - 3) + '" cy="' + (-y - 6) + '" r="1.4" class="screw"/><circle cx="' + (-x + 3) + '" cy="' + (-y - 6) + '" r="1.4" class="screw"/>' +
      '<rect class="face" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '"/>';
  }
  function bays(cols, rows, x0, y0, bw, bh, gx, gy) {
    var s = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      s += '<rect class="bay" x="' + (x0 + c * gx) + '" y="' + (y0 + r * gy) + '" width="' + bw + '" height="' + bh + '"/>';
    }
    return s;
  }
  function ports(n, x0, y, step, onEvery) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<rect class="port' + (i % onEvery === 0 ? ' on' : '') + '" x="' + (x0 + i * step) + '" y="' + y + '" width="7" height="6"/>';
    return s;
  }
  function draw(n, st) {
    switch (n.type) {
      case 'server':
        return unit(150, 70) + bays(4, 2, -62, -26, 18, 10, 21, 14) +
          '<g>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<line class="vent" x1="' + (-62 + i * 6) + '" y1="6" x2="' + (-62 + i * 6) + '" y2="24"/>'; }).join('') + '</g>' +
          ledEl(60, 16, st, false) + ledEl(60, 24, 'cyan', true) + ledEl(50, 24, 'cyan', true);
      case 'nas':
        return unit(150, 70) + bays(4, 1, -62, -24, 29, 36, 31, 0) +
          [0, 1, 2, 3].map(function (i) { return ledEl(-48 + i * 31, 20, i === 0 ? st : 'cyan', i > 0); }).join('') + ledEl(62, 22, st, false);
      case 'firewall':
        return unit(130, 46) + '<g>' + [0, 1, 2].map(function (r) {
          return [0, 1, 2, 3, 4].map(function (c) { return '<rect class="brick" fill="none" x="' + (-55 + c * 12 + (r % 2) * 5) + '" y="' + (-15 + r * 7) + '" width="11" height="6"/>'; }).join('');
        }).join('') + '</g>' + ports(4, 8, 0, 11, 1) + ledEl(50, -12, st, false) + ledEl(50, 12, 'cyan', true);
      case 'router':
        return unit(130, 46) + ports(6, -52, -8, 11, 2) + ports(6, -52, 4, 11, 3) + ledEl(50, -12, st, false) + ledEl(50, 12, 'cyan', true) +
          '<line class="vent" x1="-58" y1="14" x2="30" y2="14"/>';
      case 'switch':
        return unit(230, 44) + ports(12, -92, -12, 12.5, 2) + ports(12, -92, 2, 12.5, 3) + ledEl(98, -9, st, false) + ledEl(98, 8, 'cyan', true);
      case 'pc':
        return '<rect class="body" x="-40" y="-30" width="80" height="50" rx="2"/><rect class="screen" x="-35" y="-25" width="70" height="40"/>' +
          '<line class="txt" x1="-29" y1="-18" x2="-5" y2="-18"/><line class="txt" x1="-29" y1="-10" x2="12" y2="-10"/><line class="txt" x1="-29" y1="-2" x2="-12" y2="-2"/>' +
          '<rect class="ear" x="-8" y="20" width="16" height="8"/><rect class="body" x="-24" y="28" width="48" height="5" rx="1"/>' +
          ledEl(32, 17, st, false);
      case 'cloud':
        return '<path class="cloud" d="M-40,25 C-62,25 -62,-5 -40,-8 C-38,-32 -5,-40 8,-20 C25,-34 54,-15 44,5 C64,6 62,25 40,25 Z"/><text class="cloud-t" y="6">INTERNET</text>';
    }
    return '';
  }
  function nodeSvg(n) {
    var s = n.id ? sec(n.id) : null;
    var st = s ? statusOf(s.id).level : 'green';
    var host = s ? s.host : n.host, name = s ? s.device : n.name;
    var hw = n.w / 2 + 8, hh = n.h / 2;
    var lx = 0, ly1, ly2, anchor = 'middle';
    if (n.lab === 'top') { ly1 = -hh - 22; ly2 = -hh - 8; }
    else if (n.lab === 'bottom') { ly1 = hh + 17; ly2 = hh + 31; }
    else { lx = hw + 8; ly1 = -2; ly2 = 12; anchor = 'start'; }
    var labels = '<text class="nl-host" x="' + lx + '" y="' + ly1 + '" text-anchor="' + anchor + '">' + esc(host) + '</text>' +
      (n.lab === 'right' ? '' : '<text class="nl-name" x="' + lx + '" y="' + ly2 + '" text-anchor="' + anchor + '">' + esc(name) + '</text>');
    var pos = 'style="transform:translate(' + n.x + 'px,' + n.y + 'px);--tx:' + n.x + 'px;--ty:' + n.y + 'px"';
    var hit = '<rect class="hit" x="' + (-hw) + '" y="' + (-hh - 30) + '" width="' + (n.w + 16) + '" height="' + (n.h + 60) + '"/>';
    if (!s) return '<g class="node deco" aria-hidden="true" ' + pos + '>' + hit + draw(n, st) + labels + '</g>';
    return '<g class="node" ' + pos + ' tabindex="0" role="link" data-id="' + s.id + '" data-led="' + st + '" data-route="' + routeOf(s) + '" aria-label="' + esc(host + ' — ' + s.device + ' : ' + s.label) + '">' +
      hit + draw(n, st) + labels + '</g>';
  }
  function topologySvg() {
    var wires = WIRES.map(function (w) { return '<path class="wire ' + w[1] + '" d="' + w[0] + '"/>'; }).join('') +
      WIRES.map(function (w) { return '<path class="flow ' + w[1] + '" d="' + w[0] + '"/>'; }).join('');
    var pk = PACKETS.map(function (p) {
      return '<circle class="pkt" r="2.4"><animateMotion dur="' + p[1] + 's" begin="' + p[2] + 's" repeatCount="indefinite" path="' + p[0] + '"/></circle>';
    }).join('');
    var junctions = [210, 320, 650, 760, 870, 980].map(function (x) {
      return '<circle class="junction" cx="' + x + '" cy="320" r="3.5"/>';
    }).join('');
    return '<svg class="topo" viewBox="0 0 1340 630" role="group" aria-label="Topologie du réseau : chaque équipement ouvre une rubrique du portfolio">' +
      '<rect class="zone" x="16" y="52" width="1060" height="520"/><text class="zone-l" x="1066" y="72" text-anchor="end">LAN</text>' +
      '<rect class="zone dmz" x="448" y="82" width="184" height="136"/><text class="zone-l" x="458" y="98" style="fill:var(--or-t)">DMZ</text>' +
      '<rect class="zone" x="1196" y="412" width="134" height="150"/><text class="zone-l" x="1208" y="432">WAN</text>' +
      wires + junctions + pk + NODES.map(nodeSvg).join('') + '</svg>';
  }

  /* ------------------------- accueil ------------------------- */
  function home() {
    var M = D.meta || {};
    var stats = SECTIONS.map(function (s) { return { s: s, st: statusOf(s.id) }; });
    var okCount = stats.filter(function (x) { return x.st.level === 'green'; }).length;
    var nodesCount = NODES.length;
    var projReal = real(D.projets).length, projTpl = (D.projets || []).length - projReal;
    var misReal = real(D.missions).length, docReal = real(D.docs).length, vReal = real((D.veille || {}).analyses).length;
    var net = okCount === SECTIONS.length ? 'NOMINAL' : 'CONTENU INCOMPLET';
    var netCls = okCount === SECTIONS.length ? 'green' : 'orange';
    var inv = stats.map(function (x) {
      return '<tr data-node="' + x.s.id + '"><td>' + esc(x.s.host) + '</td><td>' + esc(x.s.device) + '</td><td><a href="' + routeOf(x.s) + '">' + esc(x.s.label) + '</a>' + (x.s.anchor ? ' <small class="in-page">dans ' + esc(PAGES[x.s.page]) + '</small>' : '') + '</td><td><span class="led-dot ' + x.st.level + '"></span> <span class="st-' + x.st.level + '">' + x.st.label + '</span></td></tr>';
    }).join('');
    return '<div class="page home">' +
      '<div class="home-head"><p class="prompt">root@portfolio:~# ./explore --network</p><h1>' + t(M.nom) + '</h1>' +
      '<p class="hero-role">' + t(M.titre) + '</p><p class="hero-status"><span class="led-dot green"></span>' + t(M.accroche) + '</p>' +
      '<p class="hint">// Cliquez sur un équipement pour ouvrir la rubrique (clavier : Tab puis Entrée). Survolez une ligne des tableaux pour le repérer sur le schéma.</p></div>' +
      '<div class="home-grid">' +
      '<section class="panel topo-panel"><h2 class="panel-h">Topologie — vue logique</h2><div class="panel-b">' +
      '<div class="topo-scroll" id="topoScroll">' + topologySvg() + '</div><div class="tip" id="tip" role="status"></div>' +
      '<div class="legend"><span>Filtrer :</span><button type="button" data-ledf="green" aria-pressed="false"><i class="led-dot green"></i> complète</button><button type="button" data-ledf="orange" aria-pressed="false"><i class="led-dot orange"></i> à compléter</button><button type="button" data-ledf="red" aria-pressed="false"><i class="led-dot red"></i> vide</button><span>traits orange : WAN / DMZ</span></div></div></section>' +
      '<aside class="panel nms" aria-label="Panneau de supervision"><h2 class="panel-h">Supervision</h2><div class="panel-b"><table><tbody>' +
      '<tr><td>Équipements</td><td>' + nodesCount + '</td></tr>' +
      '<tr><td>État du réseau</td><td class="st-' + netCls + '">' + net + '</td></tr>' +
      '<tr><td>Rubriques complètes</td><td>' + okCount + '/' + SECTIONS.length + '</td></tr>' +
      '<tr><td>Projets publiés</td><td>' + projReal + (projTpl ? ' <small>(+' + projTpl + ' modèle)</small>' : '') + '</td></tr>' +
      '<tr><td>Missions / docs / veille</td><td>' + misReal + ' / ' + docReal + ' / ' + vReal + '</td></tr>' +
      '<tr><td>Dernière MAJ</td><td>' + (M.derniereMiseAJour ? esc(M.derniereMiseAJour) : '<span class="tbd">À compléter</span>') + '</td></tr>' +
      '</tbody></table>' +
      '<p class="sub">Les voyants reflètent l\'état réel du contenu (rien d\'inventé).</p></div></aside></div>' +
      panel('Accès aux rubriques — inventaire des équipements', '<div class="table-wrap"><table class="grid"><thead><tr><th>Hôte</th><th>Équipement</th><th>Rubrique</th><th>État</th></tr></thead><tbody>' + inv + '</tbody></table></div>') +
      consolePanel() + '</div>';
  }


  /* ---- console réseau (accueil) ---- */
  function ip(id) {
    if (id === 'contact') return '192.168.0.1';
    if (id === 'alternance') return '192.168.0.2';
    if (id === 'formation') return '192.168.10.1';
    if (id === 'projets') return '172.16.10.10';
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === id) return '192.168.10.' + (10 + i);
    return '0.0.0.0';
  }
  function pathTo(id) {
    var base = ['contact', 'alternance'];
    if (id === 'contact') return ['contact'];
    if (id === 'alternance') return base;
    if (id === 'projets') return base.concat('projets');
    if (id === 'formation') return base.concat('formation');
    return base.concat('formation', id);
  }
  function consolePanel() {
    var opts = SECTIONS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.host) + ' — ' + esc(s.label) + '</option>'; }).join('');
    return panel('Console réseau — ping & traceroute (adresses fictives)',
      '<div class="toolbar"><label class="inl" for="netTarget">Cible</label><select id="netTarget">' + opts + '</select>' +
      '<button type="button" class="btn" data-net="ping">ping</button><button type="button" class="btn" data-net="trace">traceroute</button></div>' +
      '<pre class="term" id="netOut" role="log" aria-live="polite">$ choisis une cible puis lance ping ou traceroute : les équipements traversés s\'allument sur le schéma.</pre>');
  }

  /* ------------------------- en-tête de page ------------------------- */
  function head(id, title, lead) {
    var s = sec(id), st = statusOf(id);
    var crumb = s.anchor ? '<a href="#/' + s.page + '">' + s.page + '</a> / <span>' + s.anchor + '</span>' : '<span>' + s.page + '</span>';
    return '<header class="page-head"><p class="crumb"><a href="#/">~</a> / ' + crumb + '</p><h1>' + title + '</h1>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '') +
      '<p class="hosttag"><span class="led-dot ' + st.level + '"></span>' + esc(s.host) + ' · ' + esc(s.device) + ' · <span class="st-' + st.level + '">' + st.label + '</span></p></header>';
  }
  /* ---- pages regroupées : en-tête, sections ancrées, sous-navigation ---- */
  function headMulti(page, title, lead, ids, cta) {
    var tags = ids.map(function (id) {
      var s = sec(id), st = statusOf(id);
      return '<span class="hostitem"><span class="led-dot ' + st.level + '"></span>' + esc(s.host) + ' · <span class="st-' + st.level + '">' + st.label + '</span></span>';
    }).join('');
    return '<header class="page-head"><p class="crumb"><a href="#/">~</a> / <span>' + page + '</span></p><h1>' + title + '</h1><p class="lead">' + lead + '</p>' +
      (cta ? '<div class="head-cta">' + cta + '</div>' : '') + '<p class="hosttag multi">' + tags + '</p></header>';
  }
  function zone(id, n, title, intro, body, cls) {
    return '<section class="zone-block' + (cls ? ' ' + cls : '') + '" id="' + id + '" aria-labelledby="' + id + '-t"><h2 class="zone-h" id="' + id + '-t"><span class="zone-n">' + n + '</span>' + title + '</h2>' +
      (intro ? '<p class="zone-i">' + intro + '</p>' : '') + body + '</section>';
  }
  function subnav(page, items) {
    return '<nav class="toc subnav" aria-label="Sections de la page">' + items.map(function (it) {
      return '<a class="chip' + (it.star ? ' star' : '') + '" href="#/' + page + '/' + it.id + '" data-sec="' + it.id + '">' + it.label + '</a>';
    }).join('') + '</nav>';
  }
  function compTags(list) {
    if (!list || !list.length) return '<span class="tbd">À compléter</span>';
    return list.map(function (c) { return '<a class="tag c" href="#/formation-alternance/e5" title="' + esc(compLabel(c)) + '">' + esc(c) + '</a>'; }).join('');
  }
  function compLabel(code) {
    var f = allCompetences().filter(function (c) { return c.id === code; })[0];
    return f ? f.libelle : code;
  }

  /* ------------------------- CV ------------------------- */
  function certifications(list) {
    if (!list || !list.length) return '<p class="tbd">À compléter — aucun badge ni certification ajouté pour le moment</p>';
    return '<ul class="certs">' + list.map(function (x) {
      return '<li class="cert">' + (x.badge ? '<img src="' + esc(x.badge) + '" alt="Badge ' + esc(x.titre) + '" loading="lazy">' : '') +
        '<div><h3>' + t(x.titre) + '</h3><p>' + t(x.organisme) + (x.date ? ', ' + t(x.date) : '') + '</p>' +
        (x.statut ? '<span class="tag c">' + esc(x.statut) + '</span>' : '') +
        (x.lien ? ' <a href="' + esc(x.lien) + '" target="_blank" rel="noopener">Vérifier</a>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  function cv() {
    var a = D.apropos || {};
    var v = D.cv || {}, c = D.contact || {}, id = v.identite || {}, M = D.meta || {};
    var btns = (c.cvPdf ? '<a class="btn" href="' + esc(c.cvPdf) + '" target="_blank" rel="noopener">Consulter le CV (PDF)</a> <a class="btn" href="' + esc(c.cvPdf) + '" download>Télécharger</a> ' :
      '<span class="btn disabled" aria-disabled="true">CV PDF — à ajouter (contact.cvPdf)</span> ') + '<button type="button" class="btn" data-print>Imprimer cette page</button>' +
      (c.linkedin ? ' ' + linkedinBtn(c.linkedin) : '');
    var comp = ((D.competences || {}).techniques || []).map(function (gr) {
      var visibles = (gr.items || []).filter(function (i) { return Number(i.niveau) > 0; });
      if (!visibles.length) return '';
      return '<p><b class="tag c">' + esc(gr.categorie) + '</b> ' + visibles.map(function (i) { return t(i.nom); }).join(' · ') + '</p>';
    }).join('');
    var formations = '<ol class="steps">' + (v.formations || []).map(function (f) {
      return '<li><h3>' + t(f.intitule) + '</h3><p>' + t(f.periode) + ' · ' + t(f.etablissement) + '</p><p>' + t(f.detail) + '</p></li>';
    }).join('') + '</ol>';
    var exps = '<ol class="steps">' + (v.experiences || []).map(function (e) {
      return '<li><h3>' + t(e.poste) + ' — ' + t(e.entreprise) + '</h3><p>' + t(e.periode) + '</p>' + ul(e.missions) + '</li>';
    }).join('') + '</ol>';
    var divers = '<h3>Langues</h3><ul>' + (v.langues || []).map(function (l) { return '<li>' + t(l.langue) + ' : ' + t(l.niveau) + '</li>'; }).join('') + '</ul><h3>Centres d\'intérêt</h3>' + ul((v.interets || []).concat(a.interets || []));
    var photo = c.photo ? '<img class="cv-photo" src="' + esc(c.photo) + '" alt="Photo de profil">' : '';
    var brief = tabs('ap', [
      { label: 'Pourquoi le SISR ?', html: '<p>' + t(a.pourquoi) + '</p>' },
      { label: 'Objectifs professionnels', html: ul(a.objectifs) }
    ]);
    var sh = '<pre class="term" id="shellOut" role="log" aria-live="polite">$ help\nCommandes : whoami · parcours · pourquoi · objectifs · interets · ls · goto &lt;rubrique&gt; · theme · clear</pre>' +
      '<form class="term-in" id="shellForm" autocomplete="off"><span class="p">visiteur@portfolio:~$</span><input id="shellIn" aria-label="Commande" spellcheck="false" placeholder="tape une commande…"></form>' +
      '<div class="chips" style="margin-top:10px">' + ['whoami', 'parcours', 'pourquoi', 'objectifs', 'interets'].map(function (k) { return '<button type="button" class="chip" data-cmd="' + k + '">' + k + '</button>'; }).join('') + '</div>';
    return '<div class="page">' + head('cv', 'Curriculum vitae', 'Voici la version web (la version PDF reste bien sûr à disposition).') + '<p>' + btns + '</p>' +
      panel('Présentation', '<div class="cv-intro">' + photo + '<p>' + t(a.presentation) + '</p></div>') +
      panel('Informations personnelles', '<dl class="kv"><dt>Nom</dt><dd>' + t(M.nom) + '</dd><dt>E-mail</dt><dd>' + t(c.email) + '</dd><dt>Adresse</dt><dd>' + t(id.adresse) +
        '</dd><dt>Téléphone</dt><dd>' + t(id.telephone) + '</dd></dl>') +
      panel('Parcours détaillé', tabs('cv', [
        { label: 'Formation', html: formations }, { label: 'Expériences', html: exps },
        { label: 'Compétences techniques', html: comp }, { label: 'Langues · centres d’intérêt', html: divers }])) +
      panel('Badges & certifications', certifications(v.certifications)) +
      panel('En bref', brief) +
      panel('Terminal — interroge mon profil', sh) + '</div>';
  }


  /* ---- calculateur de sous-réseau ---- */
  function dot(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function bin(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].map(function (o) { return ('00000000' + o.toString(2)).slice(-8); }).join('.'); }
  function subnet(str) {
    var m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*\/\s*(\d{1,2})\s*$/.exec(str || '');
    if (!m) return null;
    var o = m.slice(1, 5).map(Number), p = +m[5];
    if (o.some(function (x) { return x > 255; }) || p > 32) return null;
    var ipn = ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
    var mask = p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
    var net = (ipn & mask) >>> 0, wild = (~mask) >>> 0, bc = (net | wild) >>> 0;
    var hosts = p === 32 ? 1 : p === 31 ? 2 : Math.pow(2, 32 - p) - 2;
    var priv = (o[0] === 10) || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) || (o[0] === 192 && o[1] === 168);
    return { p: p, ip: ipn, mask: mask, net: net, wild: wild, bc: bc, hosts: hosts, priv: priv, first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1 };
  }
  function subnetHtml(v) {
    var r = subnet(v);
    if (!r) return '<p class="tbd">Format attendu : 192.168.10.37/26</p>';
    var rows = [['Adresse réseau', dot(r.net) + '/' + r.p], ['Masque', dot(r.mask)], ['Masque (binaire)', bin(r.mask)], ['Masque inverse', dot(r.wild)],
      ['Plage d\'hôtes', dot(r.first) + ' → ' + dot(r.last)], ['Broadcast', r.p >= 31 ? '—' : dot(r.bc)], ['Hôtes utilisables', String(r.hosts)],
      ['Type', r.priv ? 'Adresse privée (RFC 1918)' : 'Adresse publique']];
    return '<dl class="kv">' + rows.map(function (x) { return '<dt>' + x[0] + '</dt><dd><code>' + esc(x[1]) + '</code></dd>'; }).join('') + '</dl>';
  }
  function subnetPanel() {
    return panel('Outil — calculateur de sous-réseau (CIDR)', '<p class="hint">Tape une adresse et son préfixe : le résultat se met à jour en direct.</p>' +
      '<div class="toolbar"><label class="inl" for="cidr">IP / CIDR</label><input id="cidr" value="192.168.10.37/26" autocomplete="off" spellcheck="false" style="max-width:260px"></div><div id="cidrOut" role="status" aria-live="polite"></div>');
  }

  /* ------------------------- Formation ------------------------- */
  function formationBody() {
    var f = D.formation || {};
    var diplome = tabs('fo', [
      { label: 'Le BTS SIO', html: '<p>Le BTS Services informatiques aux organisations (SIO) est un diplôme national de niveau 5 (bac+2) préparé en deux ans. Il propose deux options : <b>SISR</b> (Solutions d\'infrastructure, systèmes et réseaux) et <b>SLAM</b> (Solutions logicielles et applications métiers).</p>' },
      { label: 'L\'option SISR', html: '<p>L\'option SISR forme à la conception, au déploiement, à l\'exploitation et à la sécurisation d\'infrastructures systèmes et réseaux : serveurs, réseau, virtualisation, supervision, sauvegarde et cybersécurité.</p>' }]);
    var etab = '<div class="org"><div><dl class="kv"><dt>Établissement</dt><dd>' + t(f.etablissement) + '</dd><dt>Promotion</dt><dd>' + t(f.promotion) + '</dd></dl></div>' +
      '<div class="photo">' + img(f.logoEcole, 'Logo de l’école', 'logo de l’école') + '</div>' +
      '<div class="photo">' + img(f.photoSite, 'Site de l’école', 'photo du site de l’école') + '</div></div>';
    return panel('Le diplôme', diplome) +
      panel('Mon établissement', etab) +
      panel('Technologies étudiées', tags(f.technologies, 'c')) +
      panel('Travaux pratiques réalisés', '<ul>' + (f.travauxPratiques || []).map(function (p) {
        return '<li' + (p.id ? ' id="' + esc(p.id) + '"' : '') + '><b>' + t(p.titre) + '</b> — ' + t(p.description) + (p.lien ? ' <a href="' + esc(p.lien) + '">ouvrir</a>' : '') +
          ((p.competences && p.competences.length) ? '<br><span class="hint">Compétences travaillées : </span>' + compTags(p.competences) : '') + '</li>';
      }).join('') + '</ul>') +
      subnetPanel();
  }

  /* ---- simulateur de pare-feu (ACL) ---- */
  var ACL = [
    { act: 'ALLOW', src: 'Internet', dst: 'DMZ', proto: 'tcp', ports: [80, 443], txt: 'Web public vers SRV-WEB01' },
    { act: 'ALLOW', src: 'LAN', dst: 'DMZ', proto: 'tcp', ports: [22], txt: 'Administration SSH depuis le LAN' },
    { act: 'ALLOW', src: 'LAN', dst: 'Internet', proto: 'tcp', ports: [80, 443], txt: 'Navigation web' },
    { act: 'ALLOW', src: 'LAN', dst: 'Internet', proto: 'udp', ports: [53], txt: 'Résolution DNS' },
    { act: 'DENY', src: 'DMZ', dst: 'LAN', proto: 'any', ports: '*', txt: 'La DMZ ne remonte jamais vers le LAN' },
    { act: 'DENY', src: 'any', dst: 'any', proto: 'any', ports: '*', txt: 'Règle implicite : tout ce qui n\'est pas autorisé est refusé' }
  ];
  function aclPanel() {
    var Z = ['Internet', 'LAN', 'DMZ'], zs = function (id, sel) { return '<select id="' + id + '">' + Z.map(function (z) { return '<option' + (z === sel ? ' selected' : '') + '>' + z + '</option>'; }).join('') + '</select>'; };
    var rows = ACL.map(function (r, i) {
      return '<tr id="aclr' + i + '"><td>' + (i + 1) + '</td><td class="' + (r.act === 'ALLOW' ? 'st-green' : 'st-red') + '"><b>' + r.act + '</b></td><td>' + r.src + ' → ' + r.dst + '</td><td>' + r.proto + '/' + (r.ports === '*' ? 'tous' : r.ports.join(',')) + '</td><td>' + esc(r.txt) + '</td></tr>';
    }).join('');
    return panel('Simulateur — règles du pare-feu FW-01 (ACL)',
      '<p class="hint">Les règles sont lues de haut en bas : la première qui correspond s\'applique. Teste un paquet :</p>' +
      '<div class="toolbar"><label class="inl" for="aclSrc">De</label>' + zs('aclSrc', 'Internet') + '<label class="inl" for="aclDst">Vers</label>' + zs('aclDst', 'DMZ') +
      '<select id="aclProto" aria-label="Protocole"><option>tcp</option><option>udp</option></select><label class="inl" for="aclPort">Port</label><input id="aclPort" type="number" min="0" max="65535" value="443" style="width:100px"></div>' +
      '<div class="table-wrap"><table class="grid" id="aclTable"><thead><tr><th>#</th><th>Action</th><th>Flux</th><th>Proto / ports</th><th>Rôle</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="out-box" id="aclOut" role="status" aria-live="polite"></div>');
  }
  function aclRun() {
    if (!g('aclSrc')) return;
    var sv = g('aclSrc').value, dv = g('aclDst').value, pv = g('aclProto').value, port = parseInt(g('aclPort').value, 10), hit = -1, i;
    qa('#aclTable tbody tr').forEach(function (row) { row.classList.remove('hit'); });
    if (!(port >= 0 && port <= 65535)) { g('aclOut').innerHTML = '<span class="tbd">Port entre 0 et 65535</span>'; return; }
    for (i = 0; i < ACL.length; i++) {
      var r = ACL[i];
      if ((r.src === 'any' || r.src === sv) && (r.dst === 'any' || r.dst === dv) && (r.proto === 'any' || r.proto === pv) && (r.ports === '*' || r.ports.indexOf(port) > -1)) { hit = i; break; }
    }
    g('aclr' + hit).classList.add('hit');
    var ok = ACL[hit].act === 'ALLOW';
    g('aclOut').innerHTML = '<b class="' + (ok ? 'st-green' : 'st-red') + '">' + (ok ? '✔ AUTORISÉ' : '✖ BLOQUÉ') + '</b> — règle n°' + (hit + 1) + ' : ' + esc(ACL[hit].txt);
  }

  /* ------------------------- Projets ------------------------- */
  function projetsBody() {
    var list = D.projets || [], types = [];
    list.forEach(function (p) { if (p.type && types.indexOf(p.type) < 0) types.push(p.type); });
    var chips = '<button type="button" class="chip" data-pfilter="" aria-pressed="true">Tous (' + list.length + ')</button>' + types.map(function (ty) {
      return '<button type="button" class="chip" data-pfilter="' + esc(ty) + '" aria-pressed="false">' + esc(ty) + '</button>';
    }).join('');
    var cards = list.map(function (p, i) {
      var tpl = p.statut === 'a-completer';
      return '<a class="dossier' + (tpl ? ' tpl' : '') + '" data-type="' + esc(p.type) + '" href="#/projets/' + enc(p.id) + '" data-ref="DOSSIER-' + String(i + 1).padStart(3, '0') + (tpl ? ' · MODÈLE' : '') + '">' +
        '<h3>' + t(p.titre) + '</h3><p>' + t(p.type) + ' · ' + t(p.periode) + '</p><p>' + t((p.contexte || '').slice(0, 140)) + '</p>' +
        '<div class="dossier-foot">' + ((p.competences && p.competences.length) ? p.competences.map(function (c) { return '<span class="tag c" title="' + esc(compLabel(c)) + '">' + esc(c) + '</span>'; }).join('') : '<span class="tbd">À compléter</span>') + '</div></a>';
    }).join('');
    return '<div class="toolbar">' + searchBox('#projList .dossier', 'noProj', 'Rechercher un projet…') + '<div class="chips" role="group" aria-label="Filtrer par type">' + chips + '</div></div>' +
      '<div class="dossiers" id="projList">' + (cards || '<p class="tbd">Aucun projet</p>') + '</div><p class="tbd" id="noProj" hidden>Aucun projet ne correspond.</p>' + aclPanel();
  }
  function projetDetail(id) {
    var p = byId(D.projets, id);
    if (!p) return notFound();
    var docs = (p.docsLies || []).map(function (d) { var x = byId(D.docs, d); return x ? '<li><a href="#/documentation/' + enc(x.id) + '">' + t(x.titre) + '</a></li>' : ''; }).join('');
    var fich = (p.documents || []).map(function (d) { return '<li>' + t(d.titre) + (d.fichier ? ' — <a href="' + esc(d.fichier) + '" target="_blank" rel="noopener">ouvrir</a>' : '') + '</li>'; }).join('');
    return '<div class="page">' + head('projets', t(p.titre), t(p.type) + ' · ' + t(p.periode)) +
      '<p><a href="#/realisations-projets/projets">← Tous les projets</a></p>' +
      '<div class="cols">' + panel('1. Contexte', '<p>' + t(p.contexte) + '</p>') + panel('2. Problématique', '<p>' + t(p.problematique) + '</p>') + '</div>' +
      panel('3. Objectifs', ul(p.objectifs)) +
      '<div class="cols">' + panel('4. Environnement technique', '<p>' + t(p.environnement) + '</p>') +
      panel('5. Matériel et logiciels', '<h3>Matériel</h3><p>' + tags(p.materiel) + '</p><h3>Logiciels / technologies</h3><p>' + tags(p.logiciels, 'c') + '</p>') + '</div>' +
      panel('6. Étapes de réalisation', '<ol class="steps">' + (p.etapes || []).map(function (e) { return '<li><h3>' + t(e.titre) + '</h3><p>' + t(e.texte) + '</p></li>'; }).join('') + '</ol>') +
      panel('7. Difficultés rencontrées et solutions', '<div class="table-wrap"><table class="grid"><thead><tr><th>Difficulté</th><th>Solution apportée</th></tr></thead><tbody>' +
        (p.difficultes || []).map(function (d) { return '<tr><td>' + t(d.probleme) + '</td><td>' + t(d.solution) + '</td></tr>'; }).join('') + '</tbody></table></div>') +
      '<div class="cols">' + panel('8. Compétences mobilisées', '<p>' + compTags(p.competences) + '</p>') + panel('9. Résultat final', '<p>' + t(p.resultat) + '</p>') + '</div>' +
      panel('10. Captures d\'écran', '<div class="gallery">' + (p.captures || []).map(function (c) { return img(c.src, c.legende, 'capture d\'écran'); }).join('') + '</div>') +
      panel('11. Schémas d\'infrastructure', '<div class="gallery">' + (p.schemas || []).map(function (c) { return img(c.src, c.legende, 'schéma réseau'); }).join('') + '</div>') +
      panel('12. Documentation associée', '<ul>' + fich + docs + '</ul>' + ((fich || docs) ? '' : '<p class="tbd">À compléter</p>')) + '</div>';
  }

  /* ------------------------- Missions ------------------------- */
  function missionFiche(m, open, idx) {
    var tpl = m.statut === 'a-completer';
    return '<details class="fiche"' + (idx != null ? ' id="mission-' + (idx + 1) + '"' : '') + ' data-cat="' + esc(m.categorie) + '"' + (open ? ' open' : '') + '><summary><span class="tag ' + (tpl ? 'o' : 'c') + '">' + (tpl ? 'MODÈLE' : 'FICHE') + '</span>' +
      '<span class="sum-title">' + t(m.titre) + '</span><span class="tag">' + esc(m.categorie) + '</span><span>' + t(m.date) + '</span></summary><div class="body">' +
      '<dl class="kv"><dt>Contexte</dt><dd>' + t(m.contexte) + '</dd><dt>Demande</dt><dd>' + t(m.demande) + '</dd><dt>Actions</dt><dd>' + ul(m.actions) +
      '</dd><dt>Outils</dt><dd>' + tags(m.outils) + '</dd><dt>Difficulté</dt><dd>' + t(m.difficulte) + '</dd><dt>Solution</dt><dd>' + t(m.solution) +
      '</dd><dt>Résultat</dt><dd>' + t(m.resultat) + '</dd><dt>Compétences</dt><dd>' + compTags(m.competences) + '</dd><dt>Preuves</dt><dd>' +
      ((m.preuves && m.preuves.length) ? '<ul>' + m.preuves.map(function (p) { return '<li>' + t(p.titre) + (p.lien ? ' — <a href="' + esc(p.lien) + '" target="_blank" rel="noopener">ouvrir</a>' : '') + '</li>'; }).join('') + '</ul>' : '<span class="tbd">À compléter</span>') +
      '</dd></dl></div></details>';
  }
  function preuvesPanel() {
    var items = [];
    (D.missions || []).forEach(function (m) {
      (m.preuves || []).forEach(function (p) { if (p.lien && /\.(png|jpe?g|gif|webp)$/i.test(p.lien)) items.push({ src: p.lien, cap: (p.titre ? p.titre + ' — ' : '') + (m.titre || '') }); });
    });
    if (!items.length) return '';
    return panel('Preuves & captures d\'écran (' + items.length + ')', '<p class="hint">Captures des tickets associés aux fiches ci-dessus. Cliquez sur une image pour l\'agrandir.</p><div class="gallery proofs">' +
      items.map(function (x) { return img(x.src, x.cap, 'preuve'); }).join('') + '</div>');
  }
  function realisationsBody() {
    var cats = D.categoriesMissions || [], ms = D.missions || [];
    var chips = '<button type="button" class="chip" data-filter="" aria-pressed="true">Toutes (' + ms.length + ')</button>' + cats.map(function (c) {
      var n = ms.filter(function (m) { return m.categorie === c; }).length;
      return '<button type="button" class="chip" data-filter="' + esc(c) + '" aria-pressed="false">' + esc(c) + ' (' + n + ')</button>';
    }).join('');
    var max = Math.max.apply(null, [1].concat(cats.map(function (c) { return ms.filter(function (m) { return m.categorie === c; }).length; })));
    var bars = cats.map(function (c) {
      var n = ms.filter(function (m) { return m.categorie === c; }).length;
      return '<button type="button" class="bar" data-chartcat="' + esc(c) + '" title="Filtrer sur cette catégorie"><span>' + esc(c) + '</span><span><i data-w="' + Math.round(n / max * 100) + '"></i></span><b>' + n + '</b></button>';
    }).join('');
    return panel('Répartition par catégorie', '<div class="bars">' + bars + '</div>') +
      '<div class="toolbar">' + searchBox('#fiches .fiche', 'noFiche', 'Rechercher une mission…') + '<button type="button" class="chip" data-fold="open" data-target="#fiches">Tout déplier</button><button type="button" class="chip" data-fold="close" data-target="#fiches">Tout replier</button></div>' +
      '<div class="chips" role="group" aria-label="Filtrer par catégorie">' + chips + '</div><div id="fiches">' + ms.map(function (m, i) { return missionFiche(m, false, i); }).join('') +
      '</div><p class="tbd" id="noFiche" hidden>Aucune fiche ne correspond.</p>' + preuvesPanel();
  }


  function prioPanel() {
    return panel('Outil — priorité d\'un ticket (impact × urgence)',
      '<p class="hint">Matrice de priorisation de type ITIL.</p><div class="toolbar"><label class="inl" for="pImp">Impact</label><select id="pImp"><option value="1">Élevé (service entier)</option><option value="2" selected>Moyen (une équipe)</option><option value="3">Faible (un utilisateur)</option></select>' +
      '<label class="inl" for="pUrg">Urgence</label><select id="pUrg"><option value="1">Haute (bloquant)</option><option value="2" selected>Moyenne</option><option value="3">Faible (contournable)</option></select></div><div class="out-box" id="prioOut" role="status" aria-live="polite"></div>');
  }
  function prioRun() {
    if (!g('pImp')) return;
    var sc = +g('pImp').value + +g('pUrg').value;
    var P = sc <= 2 ? ['P1', 'Critique', 'prise en charge immédiate, rétablissement visé ≤ 1 h', 'red'] : sc === 3 ? ['P2', 'Haute', 'rétablissement visé ≤ 4 h', 'orange'] :
      sc === 4 ? ['P3', 'Moyenne', 'rétablissement visé ≤ 1 jour ouvré', 'cy'] : ['P4', 'Basse', 'rétablissement visé ≤ 3 jours ouvrés', 'green'];
    g('prioOut').innerHTML = '<span class="prio p-' + P[3] + '">' + P[0] + '</span> <b>' + P[1] + '</b> — ' + P[2];
  }

  /* ------------------------- Alternance ------------------------- */
  function alternanceBody() {
    var a = D.alternance || {}, e = a.entreprise || {}, s = a.service || {}, env = a.environnement || {}, ms = D.missions || [];
    var pb = (a.problemes || []).map(function (p) {
      return '<details class="fiche"><summary><span class="tag c">INCIDENT</span><span class="sum-title">' + t(p.probleme) + '</span></summary><div class="body"><p><b>Solution :</b> ' + t(p.solution) + '</p></div></details>';
    }).join('');
    var entreprise = '<div class="org org-wide"><div><dl class="kv"><dt>Entreprise</dt><dd>' + t(e.nom) + '</dd><dt>Secteur</dt><dd>' + t(e.secteur) +
      '</dd><dt>Taille</dt><dd>' + t(e.taille) + '</dd>' + (e.site ? '<dt>Site</dt><dd>' + esc(e.site) + '</dd>' : '') + '<dt>Période</dt><dd>' + t(a.periode) + '</dd></dl><p style="margin-top:12px">' + t(e.presentation) + '</p></div>' +
      '<div class="photo">' + img(a.logo, 'Logo ' + (e.nom || ''), 'logo (alternance.logo)') + '</div>' +
      '<div class="photo">' + img(a.photoSite, 'Site de l\'entreprise', 'photo du site (alternance.photoSite)') + '</div></div>';
    var missions = '<div class="table-wrap"><table class="grid"><thead><tr><th>Catégorie</th><th>Mission</th><th>Date</th></tr></thead><tbody>' + ms.map(function (m, i) {
      return '<tr><td><span class="tag c">' + esc(m.categorie) + '</span></td><td><a href="#/realisations-projets/mission-' + (i + 1) + '">' + t(m.titre) + '</a></td><td>' + t(m.date) + '</td></tr>';
    }).join('') + '</tbody></table></div><p style="margin-top:12px"><a class="btn" href="#/realisations-projets/realisations">Voir les fiches techniques détaillées</a></p>';
    return panel('Entreprise d\'accueil', entreprise) +
      '<div class="cols">' + panel('Service informatique', '<p>' + t(s.organisation) + '</p><p><b>Tuteur :</b> ' + t(s.tuteur) + '</p>') +
      panel('Environnement technique', '<p>' + t(env.infrastructure) + '</p><h3>Matériel</h3><p>' + tags(env.materiel) + '</p><h3>Logiciels</h3><p>' + tags(env.logiciels, 'c') + '</p>') + '</div>' +
      panel('Missions réalisées en entreprise (' + ms.length + ')', missions) +
      panel('Problèmes rencontrés et solutions (clique pour voir la solution)', pb || '<p class="tbd">À compléter</p>') +
      prioPanel() +
      '<div class="cols">' + panel('Compétences acquises', tags(a.competencesAcquises, 'c')) + panel('Bilan de l\'expérience', '<p>' + t(a.bilan) + '</p>') + '</div>';
  }


  /* ---- simulateur : hameçonnage vs clé FIDO2 ---- */
  var SIM = {
    otp: { label: 'Mot de passe + code SMS/OTP', steps: [
      'L\'utilisateur reçoit un e-mail « Votre session expire » avec un lien.',
      'Il arrive sur login-micr0soft.example : un faux site qui relaie tout vers le vrai service (proxy inversé).',
      'Il saisit identifiant et mot de passe : l\'attaquant les transmet au vrai service en temps réel.',
      'Le service envoie un code à usage unique ; l\'utilisateur le tape sur le faux site.',
      'L\'attaquant rejoue le code et récupère le cookie de session : il est connecté à la place de la victime.'], bad: true, verdict: '✖ COMPTE COMPROMIS — l\'OTP repose sur un secret partagé saisi par l\'utilisateur, qu\'un faux site peut lui soutirer en temps réel.' },
    fido: { label: 'Clé de sécurité FIDO2 / YubiKey', steps: [
      'L\'utilisateur reçoit le même e-mail frauduleux et clique sur le lien.',
      'Il arrive sur le même faux site login-micr0soft.example.',
      'Le navigateur demande à la clé de signer un défi ; ce défi est lié au nom de domaine réellement affiché (origine).',
      'La clé ne détient aucune clé privée enregistrée pour login-micr0soft.example : elle ne peut pas signer.',
      'Rien de réutilisable n\'a été saisi ni transmis : l\'attaquant n\'obtient aucun accès.'], bad: false, verdict: '✔ ATTAQUE BLOQUÉE — la liaison à l\'origine rend l\'hameçonnage inopérant, même si l\'utilisateur se laisse piéger.' }
  };
  var simTimer = [];
  function simRun() {
    var chip = document.querySelector('[data-auth][aria-pressed="true"]'), k = chip ? chip.getAttribute('data-auth') : 'otp', S = SIM[k], list = g('simSteps'), v = g('simVerdict');
    if (!list) return;
    simTimer.forEach(clearTimeout); simTimer = []; list.innerHTML = ''; v.hidden = true;
    S.steps.forEach(function (st, i) {
      simTimer.push(setTimeout(function () {
        var last = i === S.steps.length - 1;
        list.insertAdjacentHTML('beforeend', '<li class="' + (last ? (S.bad ? 'bad' : 'good') : '') + '"><b>' + (i + 1) + '.</b><span>' + esc(st) + '</span></li>');
        if (last) { v.className = 'verdict ' + (S.bad ? 'bad' : 'good'); v.textContent = S.verdict; v.hidden = false; }
      }, reduce ? 0 : i * 650));
    });
  }
  function simPanel() {
    return panel('Simulateur — que se passe-t-il face à un faux site de connexion ?',
      '<p class="hint">Choisis la méthode d\'authentification de la victime, puis lance l\'attaque d\'hameçonnage.</p><div class="toolbar"><div class="chips" role="group" aria-label="Méthode d\'authentification">' +
      '<button type="button" class="chip" data-auth="otp" aria-pressed="true">' + SIM.otp.label + '</button><button type="button" class="chip" data-auth="fido" aria-pressed="false">' + SIM.fido.label + '</button></div>' +
      '<button type="button" class="btn" data-attack>▶ Lancer l\'attaque</button></div><ol class="sim" id="simSteps" aria-live="polite"></ol><div class="verdict" id="simVerdict" hidden></div>');
  }
  function practicesPanel() {
    var items = [
      ['Enregistrer deux clés par administrateur', 'Une clé principale et une clé de secours rangée séparément évitent le blocage en cas de perte.'],
      ['Imposer une MFA résistante au phishing sur les comptes privilégiés', 'Pour les rôles à fort impact (admin AD, cloud, pare-feu), n\'autoriser que FIDO2 : plus de repli par SMS ou OTP.'],
      ['Protéger la clé par un code PIN', 'Si la clé est volée, le PIN FIDO2 empêche son utilisation seule.'],
      ['Prévoir inventaire, révocation et comptes de secours', 'Savoir quelle clé appartient à qui, révoquer rapidement, et garder un accès d\'urgence (break-glass) strictement contrôlé.']];
    return panel('Accès privilégiés — pistes de réflexion (à compléter avec tes sources)', items.map(function (x) {
      return '<details class="fiche"><summary><span class="tag c">BONNE PRATIQUE</span><span class="sum-title">' + x[0] + '</span></summary><div class="body"><p>' + x[1] + '</p></div></details>';
    }).join(''));
  }
  /* ------------------------- Veille : NIS 2 -------------------------
     Le lecteur RSS, les analyses et les ressources sont dans js/veille.js
     (contenu : PORTFOLIO.veille dans content.js). Ici on assemble la page et on
     garde le simulateur MFA / FIDO2 (mesure technique citée par NIS 2). */
  function veille() {
    var v = D.veille || {};
    return '<div class="page">' + head('veille', 'Veille technologique — NIS 2', 'Suivre les obligations de cybersécurité des entreprises, les relier aux mesures techniques et en tirer des recommandations.') +
      (globalThis.VeilleRSS ? globalThis.VeilleRSS.html(v) : '<p class="tbd">js/veille.js n\'est pas chargé.</p>') +
      simPanel() + practicesPanel() + '</div>';
  }


  var PORTS = [
    [20, 'TCP', 'FTP (données)', 'Transfert de fichiers', 'En clair', 'ko'], [21, 'TCP', 'FTP', 'Transfert de fichiers, identifiants visibles', 'En clair', 'ko'],
    [22, 'TCP', 'SSH', 'Administration à distance, SFTP', 'Chiffré', 'ok'], [23, 'TCP', 'Telnet', 'Administration à distance (à proscrire)', 'En clair', 'ko'],
    [25, 'TCP', 'SMTP', 'Envoi de messagerie entre serveurs', 'Selon STARTTLS', 'mid'], [53, 'UDP/TCP', 'DNS', 'Résolution de noms', 'En clair (DoT/DoH possibles)', 'mid'],
    [67, 'UDP', 'DHCP', 'Attribution d\'adresses IP', 'En clair', 'ko'], [80, 'TCP', 'HTTP', 'Web non chiffré', 'En clair', 'ko'],
    [88, 'TCP/UDP', 'Kerberos', 'Authentification Active Directory', 'Tickets chiffrés', 'ok'], [123, 'UDP', 'NTP', 'Synchronisation horaire', 'En clair', 'ko'],
    [143, 'TCP', 'IMAP', 'Lecture de messagerie', 'Selon STARTTLS', 'mid'], [161, 'UDP', 'SNMP', 'Supervision réseau (v3 chiffré)', 'Selon version', 'mid'],
    [389, 'TCP', 'LDAP', 'Annuaire Active Directory', 'En clair', 'ko'], [443, 'TCP', 'HTTPS', 'Web chiffré (TLS)', 'Chiffré', 'ok'],
    [445, 'TCP', 'SMB', 'Partages de fichiers Windows', 'Selon version', 'mid'], [514, 'UDP', 'Syslog', 'Journaux centralisés', 'En clair', 'ko'],
    [636, 'TCP', 'LDAPS', 'LDAP chiffré (TLS)', 'Chiffré', 'ok'], [3389, 'TCP', 'RDP', 'Bureau à distance Windows', 'Chiffré (à exposer avec précaution)', 'ok']
  ];
  function portsPanel() {
    var rows = PORTS.map(function (p) {
      return '<tr><td><b>' + p[0] + '</b></td><td>' + p[1] + '</td><td>' + esc(p[2]) + '</td><td>' + esc(p[3]) + '</td><td class="' + (p[5] === 'ok' ? 'st-green' : p[5] === 'ko' ? 'st-red' : 'st-orange') + '">' + esc(p[4]) + '</td></tr>';
    }).join('');
    return panel('Annuaire des ports & protocoles (recherche)', '<div class="toolbar">' + searchBox('#portTable tbody tr', 'noPort', 'Port, protocole ou service (ex. 443, ssh)…') + '</div>' +
      '<div class="table-wrap"><table class="grid" id="portTable"><thead><tr><th>Port</th><th>Transport</th><th>Service</th><th>Usage</th><th>Sécurité</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="tbd" id="noPort" hidden>Aucun port ne correspond.</p>');
  }

  /* ------------------------- Documentation ------------------------- */
  function docsBody() {
    var cats = D.categoriesDocs || [], list = D.docs || [];
    var chips = '<button type="button" class="chip" data-dfilter="" aria-pressed="true">Toutes (' + list.length + ')</button>' + cats.map(function (c) {
      return '<button type="button" class="chip" data-dfilter="' + esc(c) + '" aria-pressed="false">' + esc(c) + ' (' + list.filter(function (d) { return d.categorie === c; }).length + ')</button>';
    }).join('');
    var cards = list.map(function (d, i) {
      var tpl = d.statut === 'a-completer';
      return '<a class="dossier' + (tpl ? ' tpl' : '') + '" data-cat="' + esc(d.categorie) + '" href="#/documentation/' + enc(d.id) + '" data-ref="DOC-' + String(i + 1).padStart(3, '0') + (tpl ? ' · MODÈLE' : '') + '">' +
        '<h3>' + t(d.titre) + '</h3><p>' + t(d.description) + '</p><div class="dossier-foot"><span class="tag c">' + esc(d.categorie) + '</span>' + (d.pdf ? '<span class="tag">PDF</span>' : '') + '</div></a>';
    }).join('');
    return '<div class="toolbar">' + searchBox('#docList .dossier', 'noDoc', 'Rechercher une procédure…') + '<div class="chips" role="group" aria-label="Filtrer par catégorie">' + chips + '</div></div>' +
      '<div class="dossiers" id="docList">' + cards + '</div><p class="tbd" id="noDoc" hidden>Aucune documentation ne correspond.</p>' + portsPanel();
  }
  function docDetail(id) {
    var d = byId(D.docs, id);
    if (!d) return notFound();
    var steps = (d.etapes || []).map(function (e) {
      return '<li><h3>' + t(e.titre) + '</h3><p>' + t(e.texte) + '</p>' +
        (e.commande ? '<div class="cmd"><pre><code>' + esc(e.commande) + '</code></pre><button type="button" class="copy">Copier</button></div>' : '') +
        (e.capture ? img(e.capture, e.titre, 'capture') : '') +
        '<label class="chk"><input type="checkbox"> Étape réalisée</label></li>';
    }).join('');
    return '<div class="page">' + head('docs', t(d.titre), '<span class="tag c">' + esc(d.categorie) + '</span>') + '<p><a href="#/realisations-projets/documentation">← Toutes les documentations</a></p>' +
      '<div class="cols">' + panel('Description', '<p>' + t(d.description) + '</p>') + panel('Objectif', '<p>' + t(d.objectif) + '</p>') + '</div>' +
      '<div class="cols">' + panel('Prérequis', ul(d.prerequis)) + panel('Compétences liées', '<p>' + compTags(d.competences) + '</p>') + '</div>' +
      panel('Étapes de réalisation', '<div data-docprog="' + esc(d.id) + '"><div class="meter" aria-hidden="true"><i id="docBar"></i></div><p class="hint" id="docPct" role="status">0 / 0 étapes réalisées</p><ol class="steps">' + steps + '</ol></div>') +
      panel('Résultat attendu', '<p>' + t(d.resultat) + '</p>') +
      '<p>' + fileBtn(d.pdf, 'Télécharger le PDF') + '</p></div>';
  }

  /* ------------------------- Compétences ------------------------- */
  function lvl(n) {
    n = n || 0;
    return '<span class="lv"><span class="lvl" data-l="' + n + '" role="img" aria-label="Niveau : ' + LEVELS[n] + '"><i></i><i></i><i></i><i></i></span><span>' + LEVELS[n] + '</span></span>';
  }
  function links(items, base, quiet) {
    if (!items.length) return quiet ? '' : '<span style="color:var(--mut)">—</span>';
    return items.map(function (x) {
      var href = base === 'projets' ? '#/projets/' + enc(x.id) : base === 'documentation' ? '#/documentation/' + enc(x.id) :
        base === 'formation' ? '#/formation-alternance/' + enc(x.id) : '#/realisations-projets/mission-' + ((D.missions || []).indexOf(x) + 1);
      return '<a class="tag c" href="' + href + '">' + esc(base === 'formation' ? String(x.titre).replace(/^COMPLET\s*—\s*/, '') : x.titre) + '</a>';
    }).join('');
  }
  function e5Body() {
    var C = D.competences || {}, niv = C.niveaux || {}, ref = D.referentiel || { blocs: [] }, e5 = (D.formation || {}).epreuveE5 || {};
    var all = allCompetences(), proved = 0, cov = '';
    var rows = ref.blocs.map(function (b) {
      var prov = 0;
      var inner = b.competences.map(function (c) {
        var pr = proofsFor(c.id), has = pr.p.length || pr.t.length || pr.m.length || pr.d.length || pr.ex.length;
        if (has) { proved++; prov++; }
        return '<tr data-bloc="' + esc(b.id) + '" data-proof="' + (has ? 1 : 0) + '"><td><b>' + esc(c.id) + '</b></td><td>' + esc(c.libelle) + '</td><td class="c-lv">' + lvl(niv[c.id]) + '</td><td>' + links(pr.p, 'projets') + '</td><td>' + ((pr.m.length || pr.d.length) ? links(pr.m, 'realisations', true) + links(pr.d, 'documentation', true) : '<span style="color:var(--mut)">—</span>') +
          '</td><td>' + ((pr.t.length || pr.ex.length) ? links(pr.t, 'formation', true) + pr.ex.map(function (e) { return '<a class="tag" href="' + esc(e.lien || '#') + '" target="_blank" rel="noopener">' + esc(e.titre) + '</a>'; }).join('') : '<span style="color:var(--mut)">—</span>') + '</td></tr>';
      }).join('');
      cov += '<div class="cov"><span>' + esc(b.id) + '</span><div class="meter"><i data-w="' + Math.round(prov / b.competences.length * 100) + '"></i></div><b>' + prov + '/' + b.competences.length + '</b></div>';
      return '<tr class="bloc" data-bloc="' + esc(b.id) + '"><td colspan="6">' + esc(b.id) + ' — ' + esc(b.titre) + '</td></tr>' + inner;
    }).join('');
    var tech = '<div class="skill-groups">' + (C.techniques || []).map(function (gr) {
      return '<section class="skill-group"><h3 class="skill-group-title">' + esc(gr.categorie) + '</h3><div class="skill-group-items">' +
        gr.items.map(function (i) { return '<div class="skill"><span>' + t(i.nom) + '</span>' + lvl(i.niveau) + '</div>'; }).join('') +
        '</div></section>';
    }).join('') + '</div>';
    var chips = '<button type="button" class="chip" data-cfilter="" aria-pressed="true">Tous les blocs</button>' + ref.blocs.map(function (b) {
      return '<button type="button" class="chip" data-cfilter="' + esc(b.id) + '" aria-pressed="false">' + esc(b.id) + '</button>';
    }).join('');
    var docE5 = panel('Épreuve E5 — document de synthèse', '<p>' + t(e5.description) + '</p><p>' + fileBtn(e5.fichier, 'Consulter mon document E5') +
      (e5.fichier ? ' <a class="btn" href="' + esc(e5.fichier) + '" download>Télécharger</a>' : '') + '</p>');
    var suivi = panel('Suivi des compétences', '<div class="coverage-summary"><b>' + proved + ' / ' + all.length + '</b><span>compétences avec au moins une preuve dans le portfolio</span></div><div class="coverage-bars">' + cov + '</div><p class="coverage-levels">Niveaux : ' + LEVELS.map(function (l, i) { return i + ' = ' + l; }).join(' · ') + '</p>');
    var matrice = panel('Matrice de compétences — tableau de synthèse E5', '<p class="hint">' + esc(ref.note || '') + '</p><div class="toolbar"><div class="chips" role="group" aria-label="Filtrer par bloc">' + chips + '</div><label class="chk"><input type="checkbox" id="onlyProof"> Avec preuve uniquement</label></div>' +
      '<div class="table-wrap" tabindex="0" role="region" aria-label="Matrice de compétences"><table class="grid matrix" id="matrix"><thead><tr><th class="c-code">Code</th><th>Compétence</th><th class="c-lvl">Niveau</th><th>Projets</th><th>Missions / docs</th><th>Autres preuves</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="tbd" id="noComp" hidden>Aucune compétence ne correspond.</p>');
    return '<div class="cols">' + docE5 + suivi + '</div>' + matrice + panel('Compétences techniques', tech);
  }


  /* ------------------------- Contact ------------------------- */
  var MAILS = [
    { from: 'support@micros0ft-security.example', subj: 'Action requise : votre compte sera suspendu sous 24 h', body: 'Cliquez sur le lien pour vérifier votre identité : http://login-verif.example/compte', phish: true,
      why: 'Domaine qui imite une marque (« micros0ft »), urgence artificielle et lien externe : trois signaux classiques. Une clé FIDO2 aurait de plus refusé de s\'authentifier sur ce faux domaine.' },
    { from: 'dsi@entreprise.example', subj: 'Maintenance planifiée samedi 22 h – 23 h', body: 'Le VPN sera indisponible pendant la maintenance. Aucune action de votre part n\'est nécessaire.', phish: false,
      why: 'Message informatif, sans lien ni demande d\'identifiants, venant d\'un expéditeur interne connu. Dans le doute, vérifie par un autre canal (annuaire, téléphone).' },
    { from: 'livraison@suivi-colis.example', subj: 'Colis bloqué : réglez 1,99 € de frais', body: 'Saisissez votre carte bancaire pour débloquer la livraison dans les 12 h.', phish: true,
      why: 'Petit montant, urgence et demande de données bancaires : un scénario d\'hameçonnage très répandu. Un vrai transporteur ne demande pas la carte par e-mail.' }
  ];
  function quizPanel() {
    return panel('Pause cyber — phishing ou message légitime ?', '<p class="hint">Un petit réflexe de veille : classe chaque message. Score : <b id="qScore">0 / 0</b></p>' + MAILS.map(function (m, i) {
      return '<div class="mail" id="mail' + i + '"><div class="from">De : ' + esc(m.from) + '</div><h3>' + esc(m.subj) + '</h3><p>' + esc(m.body) + '</p><div class="chips"><button type="button" class="chip" data-q="' + i + '" data-a="phish">Phishing</button><button type="button" class="chip" data-q="' + i + '" data-a="ok">Légitime</button></div><div class="res" id="qr' + i + '" role="status"></div></div>';
    }).join(''));
  }
  var IN_ICON = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>';
  function linkedinBtn(url) {
    if (!url) return '<span class="btn disabled" aria-disabled="true">' + IN_ICON + 'LinkedIn — URL à renseigner (contact.linkedin)</span>';
    return '<a class="btn btn-in" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="Mon profil LinkedIn (s\'ouvre dans un nouvel onglet)">' + IN_ICON + 'LinkedIn</a>';
  }
  function contact() {
    var c = D.contact || {};
    var moyens = '<div class="contact-btns">' +
      (c.email ? '<a class="btn" href="mailto:' + esc(c.email) + '">✉ ' + esc(c.email) + '</a>' : '<span class="btn disabled" aria-disabled="true">✉ E-mail — à renseigner (contact.email)</span>') +
      linkedinBtn(c.linkedin) +
      (c.cvPdf ? '<a class="btn" href="' + esc(c.cvPdf) + '" target="_blank" rel="noopener">⇩ Consulter le CV (PDF)</a>' : '') + '</div>';
    return '<div class="page">' + head('contact', 'Contact', 'Une question, une opportunité ? Écrivez-moi par e-mail, retrouvez-moi sur LinkedIn ou utilisez le formulaire.') +
      '<div class="narrow">' + panel('Me contacter', moyens) + panel('Formulaire de contact', '<form id="contact-form" novalidate><label for="f-name">Nom</label><input id="f-name" name="nom" autocomplete="name" required>' +
        '<label for="f-mail">Votre e-mail</label><input id="f-mail" name="email" type="email" autocomplete="email" required>' +
        '<label for="f-subj">Objet</label><input id="f-subj" name="objet" required>' +
        '<label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="6" maxlength="1000" required></textarea><div class="cnt"><span id="cnt">0 / 1000</span></div>' +
        '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p style="margin-top:12px"><button class="btn" type="submit">Envoyer</button></p><div class="form-msg" id="formMsg" role="status"></div></form>') + quizPanel() + '</div></div>';
  }

  /* ------------------------- Formation & Alternance ------------------------- */
  function formationAlternance() {
    var e5 = (D.formation || {}).epreuveE5 || {};
    var cta = '<a class="btn primary" href="#/formation-alternance/e5">★ Accéder au tableau E5</a>' +
      (e5.fichier ? '<a class="btn" href="' + esc(e5.fichier) + '" target="_blank" rel="noopener">Document E5 (PDF)</a>' : '');
    return '<div class="page multi">' +
      headMulti('formation-alternance', 'Formation & Alternance', 'Mon parcours BTS SIO SISR, mon alternance en entreprise, les missions réalisées et la synthèse des compétences développées.', ['formation', 'alternance', 'competences'], cta) +
      subnav('formation-alternance', [{ id: 'formation', label: 'Formation' }, { id: 'alternance', label: 'Alternance' }, { id: 'e5', label: 'Tableau E5', star: true }]) +
      zone('formation', '01', 'Formation', 'Le diplôme, l\'établissement, les technologies étudiées et les travaux pratiques.', formationBody()) +
      zone('alternance', '02', 'Alternance', 'L\'entreprise d\'accueil, l\'environnement technique, les missions réalisées et les compétences acquises.', alternanceBody()) +
      zone('e5', '03', 'Tableau E5', 'Synthèse des compétences du référentiel, reliées à leurs preuves : projets, travaux pratiques, missions et documentations.', e5Body(), 'featured') + '</div>';
  }

  /* ------------------------- Réalisations & Projets ------------------------- */
  function realisationsProjets() {
    var nm = (D.missions || []).length, np = (D.projets || []).length, nd = (D.docs || []).length;
    return '<div class="page multi">' +
      headMulti('realisations-projets', 'Réalisations & Projets', 'Toutes les preuves de mes compétences au même endroit : missions en entreprise, projets, documentations techniques, captures d\'écran et justificatifs.', ['realisations', 'projets', 'docs']) +
      subnav('realisations-projets', [{ id: 'realisations', label: 'Réalisations (' + nm + ')' }, { id: 'projets', label: 'Projets (' + np + ')' }, { id: 'documentation', label: 'Documentation (' + nd + ')' }]) +
      zone('realisations', '01', 'Réalisations', 'Missions et situations professionnelles, documentées sous forme de fiches techniques avec leurs preuves.', realisationsBody()) +
      zone('projets', '02', 'Projets', 'Dossiers techniques : contexte, réalisation, difficultés et preuves. Le projet fil rouge est signalé dans chaque dossier.', projetsBody()) +
      zone('documentation', '03', 'Documentation', 'Procédures, tutoriels et documentations techniques classés par catégorie.', docsBody()) + '</div>';
  }


  function notFound() {
    return '<div class="page"><header class="page-head"><p class="crumb">~ / <span>404</span></p><h1>404 — hôte inconnu</h1><p class="lead">Cette adresse ne répond pas sur le réseau.</p></header><p><a class="btn" href="#/">Retour à la topologie</a></p></div>';
  }

  /* ------------------------- routeur ------------------------- */
  var ROUTES = {
    '': function () { return { html: home(), title: 'Portfolio BTS SIO SISR — topologie réseau' }; },
    'cv': function () { return { html: cv(), title: 'CV' }; },
    'formation-alternance': function () { return { html: formationAlternance(), title: 'Formation & Alternance' }; },
    'realisations-projets': function () { return { html: realisationsProjets(), title: 'Réalisations & Projets' }; },
    'projets': function (p) { return { html: projetDetail(p), title: 'Projets informatiques' }; },       /* fiche détaillée (la liste est dans Réalisations & Projets) */
    'documentation': function (p) { return { html: docDetail(p), title: 'Documentation technique' }; },  /* fiche détaillée */
    'veille': function () { return { html: veille(), title: 'Veille technologique' }; },
    'contact': function () { return { html: contact(), title: 'Contact' }; }
  };
  function parse(hash) {
    var p = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: p[0] || '', param: p[1] ? decodeURIComponent(p[1]) : '' };
  }
  function render(hash) {
    hash = canonical(hash) || hash;
    var r = parse(hash), fn = ROUTES[r.name];
    if (!fn) return { html: notFound(), title: '404' };
    return fn(r.param);
  }

  if (typeof module !== 'undefined') { module.exports = { render: render, statusOf: statusOf, SECTIONS: SECTIONS }; }
  if (typeof document === 'undefined') return;

  /* ------------------------- navigateur ------------------------- */
  var main = document.getElementById('main'), nav = document.getElementById('nav');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var metaDesc = document.querySelector('meta[name="description"]');

  nav.innerHTML = NAV.map(function (pg) { return '<a href="#/' + pg + '">' + esc(pg ? PAGES[pg] : 'Accueil') + '</a>'; }).join('');
  document.getElementById('navToggle').addEventListener('click', function () {
    var open = nav.classList.toggle('open'); this.setAttribute('aria-expanded', String(open));
  });

  var lastPage = null, userMoved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { passive: true }); });

  /* Rend visible l'encart visé : déplie le panneau / la fiche qui le contient, puis fait défiler jusqu'à lui. */
  function openAnchor(el) {
    var pn = el.closest('.panel.collapsed');
    if (pn) { pn.classList.remove('collapsed'); var ph = pn.querySelector(':scope > .panel-h'); if (ph) ph.setAttribute('aria-expanded', 'true'); }
    if (el.tagName === 'DETAILS') el.open = true;
    var dt = el.closest('details'); if (dt) dt.open = true;
  }
  function scrollToAnchor(id, smooth) {
    var el = id ? document.getElementById(id) : null;
    if (!el) { window.scrollTo({ top: 0, behavior: smooth && !reduce ? 'smooth' : 'auto' }); return false; }
    openAnchor(el);
    var go = function (b) { el.scrollIntoView({ block: el.matches('li, details') ? 'center' : 'start', behavior: b }); };
    if (smooth && !reduce) { go('smooth'); return true; }
    /* arrivée directe : défilement instantané, puis recalage tant que les images différées décalent la mise en page */
    userMoved = false;
    go('instant');
    var again = function () { if (!userMoved) go('instant'); };
    setTimeout(again, 350); setTimeout(again, 1000);
    main.addEventListener('load', again, true);
    setTimeout(function () { main.removeEventListener('load', again, true); }, 2500);
    return true;
  }
  function markNav(r) {
    var cur = ({ projets: 'realisations-projets', documentation: 'realisations-projets' })[r.name] || r.name;
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      if (a.getAttribute('href') === '#/' + cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    nav.classList.remove('open');
  }
  function show() {
    var canon = canonical(location.hash);
    if (canon) { try { history.replaceState(null, '', canon); } catch (e) { location.replace(canon); return; } }
    var h = canon || location.hash, r = parse(h);
    /* clic sur un lien interne à la même page regroupée : on défile sans tout re-générer (l'état des filtres est conservé) */
    if (MULTI[r.name] && r.name === lastPage && main.querySelector('.page.multi')) { markNav(r); scrollToAnchor(r.param, true); return; }
    var res = render(h), name = (D.meta || {}).nom;
    main.innerHTML = res.html;
    lastPage = r.name;
    document.title = res.title + (name && !isTbd(name) ? ' — ' + name : ' — Portfolio BTS SIO');
    if (metaDesc && (D.meta || {}).description) metaDesc.setAttribute('content', D.meta.description);
    markNav(r);
    /* lien vers un encart : #/formation-alternance/alternance, #/realisations-projets/mission-2, #/formation-alternance/tp-ec1… */
    var anchored = MULTI[r.name] && r.param && document.getElementById(r.param);
    enhance();
    if (anchored) scrollToAnchor(r.param, false); else window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    if (!r.name) bindTopology();
    onScroll();
  }
  window.addEventListener('hashchange', show);

  /* transition « connexion SSH » */
  var overlay = document.getElementById('transition'), otext = document.getElementById('transitionText');
  function bootTo(route, host, label) {
    if (reduce) { location.hash = route; return; }
    otext.innerHTML = '$ ssh admin@<b>' + esc(host) + '</b>\nConnexion à ' + esc(label) + '…\nAuthentification… <b>OK</b>';
    overlay.classList.add('on');
    setTimeout(function () { location.hash = route; setTimeout(function () { overlay.classList.remove('on'); }, 120); }, 650);
  }

  function bindTopology() {
    var wrap = document.getElementById('topoScroll'), tip = document.getElementById('tip');
    if (!wrap) return;
    var box = wrap.parentNode;
    function showTip(node) {
      var s = sec(node.getAttribute('data-id')), st = statusOf(s.id);
      tip.innerHTML = '<b>' + esc(s.host) + '</b> · ' + esc(s.device) + '<br>' + esc(s.desc) + '<small><span class="st-' + st.level + '">● ' + st.label + '</span> — clic : ' + esc(s.label) + (s.anchor ? ' (' + esc(PAGES[s.page]) + ')' : '') + '</small>';
      var nr = node.getBoundingClientRect(), br = box.getBoundingClientRect();
      var left = nr.left - br.left + nr.width / 2 - 130, top = nr.bottom - br.top + 10;
      left = Math.max(6, Math.min(left, br.width - 266));
      if (top + 110 > br.height) top = nr.top - br.top - 112;
      tip.style.left = left + 'px'; tip.style.top = Math.max(6, top) + 'px'; tip.classList.add('on');
    }
    Array.prototype.forEach.call(wrap.querySelectorAll('.node[data-id]'), function (node) {
      node.addEventListener('mouseenter', function () { showTip(node); });
      node.addEventListener('focus', function () { showTip(node); });
      node.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
      node.addEventListener('blur', function () { tip.classList.remove('on'); });
      function go() { var s = sec(node.getAttribute('data-id')); bootTo(node.getAttribute('data-route'), s.host, s.device); }
      node.addEventListener('click', go);
      node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  /* ------------------------- interactions ------------------------- */
  var io = null, netTimer = [];
  var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  var totop = document.createElement('button'); totop.type = 'button'; totop.className = 'totop'; totop.setAttribute('aria-label', 'Retour en haut de page'); totop.textContent = '↑';
  var lb = document.createElement('div'); lb.id = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image agrandie');
  lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(bar); document.body.appendChild(totop); document.body.appendChild(lb);

  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', cur);
    try { localStorage.setItem('theme', cur); } catch (e) { /* stockage indisponible */ }
  }

  function filterBy(sel, attr, v, msg) {
    qa(sel).forEach(function (f) { setH(f, 'hc', !!v && f.getAttribute(attr) !== v); });
    recount(sel, msg);
  }
  function matrixFilter() {
    var chip = document.querySelector('[data-cfilter][aria-pressed="true"]'), bloc = chip ? chip.getAttribute('data-cfilter') : '';
    var only = g('onlyProof') && g('onlyProof').checked, n = 0;
    qa('#matrix tbody tr').forEach(function (r) {
      var isBloc = r.classList.contains('bloc'), hide = !!bloc && r.getAttribute('data-bloc') !== bloc;
      if (!isBloc && only && r.getAttribute('data-proof') === '0') hide = true;
      r.hidden = hide;
      if (!hide && !isBloc) n++;
    });
    if (g('noComp')) g('noComp').hidden = n > 0;
  }
  function selectTab(tb) {
    qa('.tab', tb.parentNode).forEach(function (x) {
      var on = x === tb;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      g(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  function docProgress(save) {
    var w = document.querySelector('[data-docprog]'); if (!w) return;
    var key = 'doc:' + w.getAttribute('data-docprog'), boxes = qa('.chk input', w), done = [];
    if (!save) { try { var sv = JSON.parse(localStorage.getItem(key) || '[]'); boxes.forEach(function (b, i) { b.checked = sv.indexOf(i) > -1; }); } catch (e) { /* ignoré */ } }
    boxes.forEach(function (b, i) { b.closest('li').classList.toggle('done', b.checked); if (b.checked) done.push(i); });
    if (save) { try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) { /* ignoré */ } }
    g('docBar').style.width = (boxes.length ? done.length / boxes.length * 100 : 0) + '%';
    g('docPct').textContent = done.length + ' / ' + boxes.length + ' étapes réalisées';
  }

  /* console réseau */
  function pulse(id) {
    var n = document.querySelector('.node[data-id="' + id + '"]'); if (!n) return;
    n.classList.add('hl'); netTimer.push(setTimeout(function () { n.classList.remove('hl'); }, 900));
  }
  function netRun(mode) {
    var out = g('netOut'); if (!out) return;
    var id = g('netTarget').value, s = sec(id), path = pathTo(id), lines = [], i;
    var rnd = function (a, b) { return (a + Math.random() * (b - a)).toFixed(1); };
    netTimer.forEach(clearTimeout); netTimer = [];
    if (mode === 'ping') {
      lines.push('$ ping -c 4 ' + s.host + ' (' + ip(id) + ')');
      for (i = 1; i <= 4; i++) lines.push('64 octets de ' + ip(id) + ' : icmp_seq=' + i + ' ttl=' + (64 - path.length) + ' temps=' + rnd(path.length * 0.8, path.length * 1.6 + 1) + ' ms');
      lines.push('--- 4 paquets transmis, 4 reçus, 0 % de perte');
    } else {
      lines.push('$ traceroute ' + s.host + ' (' + ip(id) + ')');
      path.forEach(function (h, k) { lines.push((k + 1) + '  ' + sec(h).host + ' (' + ip(h) + ')  ' + rnd(k + 0.4, k + 1.4) + ' ms'); });
      lines.push('Destination atteinte en ' + path.length + ' saut' + (path.length > 1 ? 's' : ''));
    }
    out.textContent = '';
    lines.forEach(function (l, k) {
      netTimer.push(setTimeout(function () {
        out.textContent += (k ? '\n' : '') + l; out.scrollTop = out.scrollHeight;
        if (mode === 'trace' && k >= 1 && k <= path.length) pulse(path[k - 1]);
        if (mode === 'ping' && k === 1) path.forEach(pulse);
      }, reduce ? 0 : k * 380));
    });
  }

  /* terminal de la page CV */
  function shellExec(raw) {
    var out = g('shellOut'); if (!out) return;
    var parts = raw.trim().split(/\s+/), cmd = (parts[0] || '').toLowerCase(), a = D.apropos || {}, M = D.meta || {}, res, tgt;
    var pl = function (x) { return isTbd(x) ? '(à compléter)' : x; };
    switch (cmd) {
      case '': return;
      case 'help': res = 'Commandes : whoami · parcours · pourquoi · objectifs · interets · ls · goto <rubrique> · theme · clear'; break;
      case 'whoami': res = pl(M.nom) + ' — ' + pl(M.titre) + '\n' + pl(M.accroche); break;
      case 'parcours': res = (a.parcours || []).map(function (p) { return pl(p.periode) + '  ' + pl(p.texte); }).join('\n') || '(à compléter)'; break;
      case 'pourquoi': res = pl(a.pourquoi); break;
      case 'objectifs': res = (a.objectifs || []).map(pl).join('\n'); break;
      case 'interets': res = (a.interets || []).map(pl).join('\n'); break;
      case 'ls': res = SECTIONS.map(function (x) { return x.slug; }).join('  '); break;
      case 'theme': toggleTheme(); res = 'Thème changé.'; break;
      case 'goto':
        tgt = SECTIONS.filter(function (x) { var q = (parts[1] || '').toLowerCase(); return x.slug === q || x.id === q; })[0];
        if (!tgt) { res = 'goto : rubrique inconnue (essaie « ls »)'; break; }
        res = 'Connexion à ' + tgt.host + '…'; setTimeout(function () { location.hash = routeOf(tgt); }, 500); break;
      case 'clear': out.textContent = ''; return;
      default: res = cmd + ' : commande introuvable (tape « help »)';
    }
    out.textContent += '\n$ ' + raw.trim() + '\n' + res; out.scrollTop = out.scrollHeight;
  }

  /* barre de progression, retour en haut, sommaire */
  function spy() {
    var sub = document.querySelector('.subnav');
    if (sub) {
      var on = null;
      qa('#main .zone-block').forEach(function (z) { if (z.getBoundingClientRect().top < 170) on = z.id; });
      if (!on) { var z0 = document.querySelector('#main .zone-block'); on = z0 && z0.getBoundingClientRect().top < window.innerHeight * 0.5 ? z0.id : null; }
      qa('a[data-sec]', sub).forEach(function (a) { var is = a.getAttribute('data-sec') === on; a.classList.toggle('on', is); if (is) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      return;
    }
    var toc = document.querySelector('.toc'); if (!toc) return;
    var cur = null;
    qa('#main .panel[id^="sec-"]').forEach(function (p) { if (p.getBoundingClientRect().top < 160) cur = p.id; });
    qa('button', toc).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-to') === cur); });
  }
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
    totop.classList.toggle('on', h.scrollTop > 420);
    spy();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function enhance() {
    if (io) { io.disconnect(); io = null; }
    var ps = qa('.panel', main), page = main.querySelector('.page:not(.home)'), headEl = page && page.querySelector('.page-head');
    if (headEl && ps.length >= 4 && !page.classList.contains('multi')) {
      ps.forEach(function (p, i) { p.id = 'sec-' + i; });
      var nv = document.createElement('nav'); nv.className = 'toc'; nv.setAttribute('aria-label', 'Sommaire de la page');
      nv.innerHTML = ps.map(function (p, i) { return '<button type="button" class="chip" data-to="sec-' + i + '">' + esc(p.querySelector('.panel-h').textContent.trim()) + '</button>'; }).join('');
      headEl.insertAdjacentElement('afterend', nv);
    }
    ps.forEach(function (p) {
      var h = p.querySelector(':scope > .panel-h');
      if (h) { h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'true'); h.insertAdjacentHTML('beforeend', '<span class="chev" aria-hidden="true">▾</span>'); }
    });
    if ('IntersectionObserver' in window && !reduce) {
      io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.04 });
      ps.forEach(function (p) { p.classList.add('reveal'); io.observe(p); });
    }
    qa('[data-w]').forEach(function (b) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, 60); });
    docProgress(false); matrixFilter(); prioRun(); aclRun();
    if (g('cidr')) g('cidrOut').innerHTML = subnetHtml(g('cidr').value);
    if (g('veilleApp') && globalThis.VeilleRSS) globalThis.VeilleRSS.mount(g('veilleApp'), D.veille);
    onScroll();
  }

  /* survol : tableau <-> schéma */
  function hl(id, on) {
    qa('tr[data-node="' + id + '"]').forEach(function (r) { r.classList.toggle('hl', on); });
    qa('.node[data-id="' + id + '"]').forEach(function (n) { n.classList.toggle('hl', on); });
  }
  document.addEventListener('mouseover', function (e) { var r = e.target.closest && e.target.closest('tr[data-node], .node[data-id]'); if (r) hl(r.getAttribute('data-node') || r.getAttribute('data-id'), true); });
  document.addEventListener('mouseout', function (e) { var r = e.target.closest && e.target.closest('tr[data-node], .node[data-id]'); if (r) hl(r.getAttribute('data-node') || r.getAttribute('data-id'), false); });

  document.addEventListener('click', function (e) {
    var T = e.target;
    var b = T.closest('[data-filter],[data-dfilter],[data-pfilter],[data-cfilter]');
    if (b) {
      Array.prototype.forEach.call(b.parentNode.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      if (b.hasAttribute('data-filter')) filterBy('#fiches .fiche', 'data-cat', b.getAttribute('data-filter'), 'noFiche');
      else if (b.hasAttribute('data-dfilter')) filterBy('#docList .dossier', 'data-cat', b.getAttribute('data-dfilter'), 'noDoc');
      else if (b.hasAttribute('data-pfilter')) filterBy('#projList .dossier', 'data-type', b.getAttribute('data-pfilter'), 'noProj');
      else matrixFilter();
      return;
    }
    var el = T.closest('.tab'); if (el) { selectTab(el); return; }
    el = T.closest('[data-fold]'); if (el) { qa(el.getAttribute('data-target') + ' details').forEach(function (d) { d.open = el.getAttribute('data-fold') === 'open'; }); return; }
    el = T.closest('[data-chartcat]'); if (el) { var chip = document.querySelector('[data-filter="' + el.getAttribute('data-chartcat').replace(/"/g, '\\"') + '"]'); if (chip) chip.click(); return; }
    el = T.closest('[data-to]'); if (el) { var tgt = g(el.getAttribute('data-to')); if (tgt) tgt.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    el = T.closest('[data-print]'); if (el) { window.print(); return; }
    el = T.closest('[data-net]'); if (el) { netRun(el.getAttribute('data-net')); return; }
    el = T.closest('[data-cmd]'); if (el) { shellExec(el.getAttribute('data-cmd')); return; }
    el = T.closest('[data-ledf]');
    if (el) {
      var on = el.getAttribute('aria-pressed') !== 'true', svg = document.querySelector('.topo');
      qa('[data-ledf]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      qa('.node').forEach(function (n) { n.classList.remove('on-f'); });
      if (svg) svg.classList.toggle('dim', on);
      if (on) { el.setAttribute('aria-pressed', 'true'); qa('.node[data-led="' + el.getAttribute('data-ledf') + '"]').forEach(function (n) { n.classList.add('on-f'); }); }
      return;
    }
    el = T.closest('[data-auth]'); if (el) { Array.prototype.forEach.call(el.parentNode.children, function (c) { c.setAttribute('aria-pressed', c === el ? 'true' : 'false'); }); return; }
    el = T.closest('[data-attack]'); if (el) { simRun(); return; }
    el = T.closest('[data-q]');
    if (el) {
      var i = +el.getAttribute('data-q'), m = MAILS[i], good = (el.getAttribute('data-a') === 'phish') === m.phish, box = g('mail' + i);
      box.classList.add(good ? 'right' : 'wrong');
      qa('[data-q="' + i + '"]', box).forEach(function (x) { x.disabled = true; });
      g('qr' + i).innerHTML = '<b class="' + (good ? 'st-green' : 'st-red') + '">' + (good ? '✔ Bien vu.' : '✖ Raté.') + '</b> ' + esc(m.why);
      var ok = qa('.mail.right').length, all = qa('.mail.right, .mail.wrong').length;
      g('qScore').textContent = ok + ' / ' + all;
      return;
    }
    if (T === totop) { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (T.closest('#lightbox')) { lb.classList.remove('on'); return; }
    if (T.tagName === 'IMG' && T.closest('figure') && main.contains(T)) {
      lb.querySelector('img').src = T.src; lb.querySelector('img').alt = T.alt; lb.querySelector('figcaption').textContent = T.alt; lb.classList.add('on'); return;
    }
    el = T.closest('#themeToggle'); if (el) { toggleTheme(); return; }
    el = T.closest('.panel-h[role="button"]');
    if (el && !T.closest('a')) { var p = el.parentNode, c = p.classList.toggle('collapsed'); el.setAttribute('aria-expanded', String(!c)); return; }
    el = T.closest('tr[data-go]'); if (el && !T.closest('a')) { location.hash = el.getAttribute('data-go'); return; }
    var cp = T.closest('.copy');
    if (cp) {
      var code = cp.parentNode.querySelector('code').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () { cp.textContent = 'Copié'; }, function () { cp.textContent = 'Sélectionner'; });
      setTimeout(function () { cp.textContent = 'Copier'; }, 1500);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') lb.classList.remove('on');
    var h = e.target.closest && e.target.closest('.panel-h[role="button"]');
    if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); h.click(); return; }
    var tb = e.target.closest && e.target.closest('.tab');
    if (tb && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var all = qa('.tab', tb.parentNode), k = all.indexOf(tb) + (e.key === 'ArrowRight' ? 1 : -1);
      var nx = all[(k + all.length) % all.length]; selectTab(nx); nx.focus();
    }
  });

  document.addEventListener('input', function (e) {
    var T = e.target, s = T.closest && T.closest('[data-search]');
    if (s) {
      var q = s.value.trim().toLowerCase(), sel = s.getAttribute('data-search');
      qa(sel).forEach(function (it) { setH(it, 'hq', q && it.textContent.toLowerCase().indexOf(q) < 0); });
      recount(sel, s.getAttribute('data-msg'));
    }
    if (T.id === 'cidr') g('cidrOut').innerHTML = subnetHtml(T.value);
    if (T.id === 'f-msg') g('cnt').textContent = T.value.length + ' / 1000';
    if (/^acl/.test(T.id || '')) aclRun();
  });
  document.addEventListener('change', function (e) {
    var T = e.target;
    if (T.id === 'onlyProof') matrixFilter();
    if (T.id === 'pImp' || T.id === 'pUrg') prioRun();
    if (/^acl/.test(T.id || '')) aclRun();
    if (T.closest && T.closest('[data-docprog]') && T.type === 'checkbox') docProgress(true);
  });
  document.addEventListener('focusout', function (e) {
    var T = e.target;
    if (T.closest && T.closest('#contact-form') && /^(INPUT|TEXTAREA)$/.test(T.tagName)) T.classList.add('touched');
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'shellForm') { e.preventDefault(); var inp = g('shellIn'); shellExec(inp.value); inp.value = ''; }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('#contact-form');
    if (!f) return;
    e.preventDefault();
    var msg = document.getElementById('formMsg'), c = D.contact || {}, data = {};
    new FormData(f).forEach(function (v, k) { data[k] = String(v); });
    if (data.website) return;
    if (!data.nom || !/\S+@\S+\.\S+/.test(data.email || '') || !data.objet || !data.message) { msg.className = 'form-msg st-orange'; msg.textContent = 'Merci de remplir tous les champs avec un e-mail valide.'; return; }
    if (c.formEndpoint) {
      msg.className = 'form-msg'; msg.textContent = 'Envoi en cours…';
      fetch(c.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(); msg.className = 'form-msg st-green'; msg.textContent = 'Message envoyé, merci !'; f.reset(); })
        .catch(function () { msg.className = 'form-msg st-red'; msg.textContent = 'Échec de l\'envoi. Écrivez-moi directement par e-mail.'; });
    } else if (c.email) {
      location.href = 'mailto:' + c.email + '?subject=' + enc(data.objet) + '&body=' + enc(data.message + '\n\n— ' + data.nom + ' (' + data.email + ')');
      msg.className = 'form-msg st-green'; msg.textContent = 'Votre application de messagerie s\'ouvre avec le message prérempli.';
    } else {
      msg.className = 'form-msg st-orange'; msg.textContent = 'Formulaire non configuré : renseigner contact.email ou contact.formEndpoint dans content.js.';
    }
  });
  show();
})();
