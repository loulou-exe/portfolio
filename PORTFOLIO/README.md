# Portfolio BTS SIO SISR — infrastructure interactive

Site statique (HTML/CSS/JS, **aucune dépendance, aucun build**). Ouvre `index.html` dans ton navigateur, ou lance un petit serveur local :

```bash
python -m http.server 8080   # puis http://localhost:8080
```

## Structure

```
index.html          coquille de la page (menu, SEO, accessibilité)
css/style.css       thème « supervision réseau »
js/content.js       TOUT TON CONTENU  ← le seul fichier à modifier
js/app.js           topologie SVG, routeur, rubriques (à ne pas toucher)
js/veille.js        rubrique Veille : lecteur RSS, filtres, indicateurs (à ne pas toucher)
css/veille.css      styles de la rubrique Veille
scripts/            update-veille.mjs (archive RSS) et rss-proxy-worker.js (proxy optionnel)
data/veille.json    archive des flux RSS, générée par le script
.github/workflows/  mise à jour automatique de l'archive (GitHub Actions)
assets/             tes images, schémas, PDF
```

## Modifier le contenu

Ouvre `js/content.js`. Chaque texte « À compléter » s'affiche en orange sur le site. Quand une rubrique n'en contient plus, sa LED passe au **vert** sur la topologie (rouge = vide, orange = à compléter). Les compteurs du panneau de supervision sont calculés depuis ce fichier : rien n'est inventé.

| Je veux… | Je fais… |
|---|---|
| Ajouter un projet / une mission / une doc / un article | Copie un bloc `{ … }` du tableau (`projets`, `missions`, `docs`, `veille.articles`), change son `id`, remplis-le, **supprime la ligne `statut: "a-completer"`** |
| Ajouter une image ou un PDF | Dépose le fichier dans `assets/`, puis écris le chemin (`"assets/captures/ad-01.png"`) |
| Mettre mon CV en PDF | `contact.cvPdf: "assets/cv.pdf"` |
| Lier une compétence | Ajoute son code dans `competences: ["B2.1", …]` (codes dans `referentiel`) |
| Indiquer un niveau de maîtrise | `competences.niveaux: { "B2.1": 2 }` (0 à 4) |
| Adapter au référentiel officiel | Modifie `referentiel.blocs` (libellés à vérifier sur Éduscol) |

La matrice de compétences se remplit **toute seule** : elle relie chaque compétence aux projets, missions et documentations qui la citent (les modèles « À compléter » ne comptent pas comme preuves).

## Correspondance topologie → rubriques

| Équipement | Rubrique |
|---|---|
| Serveur principal | À propos |
| Serveur AD / DNS / DHCP | Compétences |
| Serveur Web (DMZ) | Projets |
| NAS | Documentation |
| Pare-feu | Alternance |
| Switch principal | Formation |
| Poste client | CV |
| Serveur de supervision | Veille |
| Serveur de sauvegarde | Réalisations (missions) |
| Routeur / passerelle | Contact |

## Formulaire de contact

Un site statique ne peut pas envoyer d'e-mail seul. Deux options : laisser `contact.formEndpoint` vide (le formulaire ouvre ton client mail avec le message prérempli), ou y mettre l'URL d'un service de formulaire (Formspree, Getform…).

## Mise en ligne

Dépose le dossier tel quel sur GitHub Pages, Netlify, Cloudflare Pages ou l'hébergement de ton établissement. La navigation utilise des liens `#/…` : elle fonctionne partout, y compris en ouvrant le fichier directement.

## Choix techniques

- JavaScript natif + SVG plutôt que React/Next : modification du contenu sans reconstruire le site, chargement très rapide, aucune installation.
- Accessibilité : lien d'évitement, équipements atteignables au clavier (Tab / Entrée), tableau d'inventaire équivalent à la topologie, `prefers-reduced-motion` respecté, contrastes élevés.
- Responsive : la topologie défile horizontalement sur mobile, l'inventaire en dessous reste cliquable.
- SEO : titres de page dynamiques, métadonnées, `description` modifiable (`meta.description`).


## Ajouter le document de l'épreuve E5

1. Exporte ton document E5 en PDF.
2. Dépose-le dans `assets/`, par exemple `assets/epreuve-e5.pdf`.
3. Dans `js/content.js`, retrouve `formation.epreuveE5` et remplace `fichier: ""` par `fichier: "assets/epreuve-e5.pdf"`.
4. Remets en ligne le dossier du portfolio. Le bouton « Consulter mon document E5 » apparaîtra dans la rubrique **Formation**.


## Rubrique Veille (NIS 2)

Tout se règle dans `veille` de `js/content.js` : problématique, objectifs, `sources` RSS, `analyses`, `ressources`.

**Ajouter une analyse** : copie le modèle commenté dans `veille.analyses`, remplis-le. Les analyses sont dans ce fichier : l'actualisation du flux ne les touche jamais. L'analyse de départ porte `brouillon: true` : relis-la, reformule-la avec tes mots, vérifie le statut de la loi Résilience, puis supprime cette ligne (la LED de la rubrique passera au vert).

**Ajouter / désactiver / remplacer une source** : bloc dans `veille.sources` (`actif: false` pour la mettre en pause, `urlsSecours` pour les flux de remplacement).

**Pourquoi un flux peut ne pas s'afficher en direct** : les navigateurs bloquent (CORS) la lecture d'un flux d'un autre site. Le lecteur essaie donc, pour chaque source : proxy personnel → lecture directe → flux de remplacement → archive locale. Deux solutions sans proxy public tiers :
1. **Archive automatique (recommandée)** : `node scripts/update-veille.mjs` télécharge les flux côté serveur et écrit `data/veille.json`. Sur GitHub, `.github/workflows/veille.yml` le fait toutes les 3 heures (le dossier `.github` doit être à la racine du dépôt, à côté de `index.html`).
2. **Proxy personnel** : `scripts/rss-proxy-worker.js` (Cloudflare Worker à liste blanche), puis `veille.rss.proxy` dans `content.js`.

Le site doit être ouvert via `http://` ou `https://` (pas en double-cliquant sur `index.html`) pour que la lecture des flux et de l'archive fonctionne.
