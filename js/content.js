/* =====================================================================
   CONTENU DU PORTFOLIO — C'EST LE SEUL FICHIER À MODIFIER
   ---------------------------------------------------------------------
   - Tout texte qui commence par « À compléter » est affiché en orange
     comme un emplacement vide, et fait passer la LED de la rubrique
     correspondante à l'orange sur la topologie.
   - Quand tu remplaces tous les « À compléter » d'une rubrique, sa LED
     passe automatiquement au vert.
   - Pour AJOUTER un projet / une mission / une documentation / un
     article de veille : copie un bloc { ... } du tableau, change son
     "id" (unique, sans espaces) et remplis les champs. Supprime la ligne
     `statut: "a-completer"` d'un bloc terminé : il compte alors comme
     contenu réel (compteurs, matrice de compétences).
   - Images / PDF : dépose-les dans le dossier assets/ puis écris le
     chemin, ex. "assets/captures/ad-01.png". Sans chemin, un emplacement
     est affiché.
   - Codes de compétences (champ "competences") : voir `referentiel`
     plus bas (B1.1, B2.2, B3.4…).
   ===================================================================== */

globalThis.PORTFOLIO = {

  /* ---------------- Identité générale ---------------- */
  meta: {
    nom: "Louise GUERRERO",
    titre: "Étudiante en BTS SIO option SISR",
    accroche: "Je suis actuellement en Alternance chez Helpline !",
    derniereMiseAJour: "2026-12-22",         
    description: "Voici le Portfolio de mon BTS SIO option SISR : projets, alternance, veille et documentation techniques."
  },

  contact: {
    email: "louise.guerreropro@outlook.fr",                      // ex. "prenom.nom@exemple.fr"
    linkedin: "https://www.linkedin.com/in/louise-g-b7363234a?utm_source=share_via&utm_content=profile&utm_medium=member_ios",                   // URL complète
                        // URL complète (optionnel)
    cvPdf: "assets/CV.pdf",
    photo: "assets/photo.jpeg",
    formEndpoint: "https://formspree.io/f/xeagyboo"                // URL Formspree/Getform… (optionnel) ; sinon le formulaire ouvre ton client mail
  },

  /* ---------------- Profil (affiché sur la page CV) ---------------- */
  apropos: {
    presentation: "Je suis Louise GUERRERO. Après plusieurs expériences professionnelles, j'ai choisi de reprendre mes études à INGETIS pour préparer un BTS SIO option SISR en alternance. Mon intérêt pour l'informatique s'est confirmé autour de l'infrastructure, des réseaux et de la cybersécurité : j'aime comprendre le fonctionnement d'un système d'information, puis le déployer et le sécuriser. Technicienne de proximité chez Helpline, je découvre au fil de mes missions de nombreux domaines de l'informatique. En formation, j'ai également réalisé plusieurs travaux pratiques sur hyperviseur (Windows et Linux) et sur Cisco. À terme, je souhaite poursuivre mes études dans l'audit, voire allier le droit à cette expertise technique.",
    parcours: [
      { periode: "2025-2027", texte: "BTS SIO/SISR chez INGETIS en alternance chez HELPLINE" },
      { periode: "2022/2025", texte: "Secrétaire Vétérinaire au Centre Hospitalier Vétérinaire Frégis"}
    ],
    pourquoi: "Ayant des appétences pour l'IT j'avais besoin d'un diplome alliant technique et formation tout en étant général, je suis ravie de pouvoir préciser ces objectifs en avançant dans mon parcours",
    objectifs: ["Auditrice informatique et cybersécurité, Analyste GRC (Governance, Risk & Compliance),Chargée de conformité RGPD"],
    interets: ["Cisco, le réseau en général, le droit dans l'informatique"]
  },

  /* ---------------- CV ---------------- */
  cv: {
    identite: {
      adresse: "Paris",
      telephone: "06 00 00 00 00"
    },
    formations: [
      { periode: "2025/2027", intitule: "BTS SIO option SISR", etablissement: "INGETIS", detail: "Paris" },
      { periode: "2020/2021", intitule: "Licence de Tourisme", etablissement: "ESTHUA", detail: "Angers" },
      { periode: "2018/2020", intitule: "Licence de droit", etablissement: "UFR", detail: "Nancy" },
      { periode: "2016/2018", intitule: "Baccalauréat ES", etablissement: "Lycée François Arago", detail: "Reims" }
    ],
    experiences: [
      { periode: "2025/2027", poste: "Technicienne de proximité", entreprise: "HELPLINE", missions: [
              "Support de proximité et résolution d'incidents (N1/N2) : traitement des tickets d'incidents et des demandes via ServiceNow dans le respect des SLA, diagnostic et dépannage matériel et logiciel sur site ou à distance.", "Déploiement et cycle de vie des postes : masterisation, préparation, installation et renouvellement des postes de travail (Windows) et de la flotte mobile via Intune et Tanium.", 
              "Administration des identités et accès : gestion des comptes utilisateurs, des groupes et des droits d'accès dans l'Active Directory et Entra ID.", 
              "Gestion de parc et logistique IT : Suivi des entrées et sorties de stock, mise à jour de la base de données de gestion des configurations, étiquetage, blanchiment (effacement sécurisé) et broker (avec broke agrée) ou mise en place d’une possibilité de don aux utilisateurs.",
              "Maintenance de l'environnement de travail : support sur les périphériques d'impression, vérification ou dépannage des équipements de visioconférence en salle de réunion.",
              "Accompagnement utilisateur : prise en main des nouveaux arrivants (onboarding), support VIP et rédaction de procédures techniques pour la base de connaissances."] },
      { periode: "2022/2025", poste: "Secrétaire Vétérinaire", entreprise: "CHV Frégis", missions: [
              "Accueil physique et téléphonique des clients.",
              "Gestion des rendez-vous/urgences et dossiers administratifs.",
              "Saisie et mise à jour des données dans le logiciel métier.",
              "Gestion des informations confidentielles.",
              "Suivi des réglements.",
              "Classement et archivage numérique des documents.",
              "Assistance à l'organisation quotidienne de l'hopital.", 
              "Traitement des demandes et sensibilisation à la confidentialité ainsi qu'à la protection des données."] },
      { periode: "2020/2021", poste: "Equipière polyvalente, Formatrice, Manager", entreprise: "Mc Donalds", missions: [ 
              "Gestion des opérations quotidiennes, utilisation des outils informatiques et des logiciels internes, application et contrôle des procédures.",
              "Formation et accompagnement des nouveaux collaborateurs, transmission des bonnes pratiques et sensibilisation au respect des consignes.",
              "En tant que manager, supervision des équipes, gestion des priorités, résolution des incidents opérationnels, suivi des performances et coordination des activités."] }
    ],
    langues: [{ langue: "ANGLAIS & ESPAGNOL", niveau: "C1" }],
    interets: ["Litterature, Jujitsu brésilien, Jeux vidéos"],
    /* Badges et certifications : un bloc par élément, dans les crochets. Exemple à copier :
       { titre: "Nom de la certification", organisme: "Organisme", date: "2027", statut: "Obtenue",
         badge: "assets/badge.png", lien: "https://..." }
       statut, badge et lien sont facultatifs. */
    certifications: [
      { titre: "Atelier RGPD, module 1 : Le RGPD et ses notions clés.", organisme: "CNIL", date: "2026", statut: "Obtenue",
        lien: "assets/CNILM1.pdf" },
       { titre: "Atelier RGPD, module 2 : Les principes de la protection des données.", organisme: "CNIL", date: "2026", statut: "Obtenue",
        lien: "assets/CNILM2.pdf"},
       { titre: "Atelier RGPD, module 3 : Les responsabilités des acteurs.", organisme: "CNIL", date: "2026", statut: "En cours d'obtention",
        /*lien: "assets/CNILM3.pdf"*/},
         { titre: "Atelier RGPD, module 4 : Le DPO et les outils de la conformité.", organisme: "CNIL", date: "2026", statut: "En cours d'obtention",
        /*lien: "assets/CNILM4.pdf"*/},
         { titre: "Atelier RGPD, module 5 : Les collectivités territoriales.", organisme: "CNIL", date: "2026", statut: "En cours d'obtention",
        /*lien: "assets/CNILM5.pdf"*/},
         { titre: "Atelier RGPD, module 6 : Travail et données personnelles.", organisme: "CNIL", date: "2026", statut: "En cours d'obtention",
        /*lien: "assets/CNILM6.pdf"*/},
      { titre: "Introduction à la cybersécurité", organisme: "Cisco Networking Academy", date: "2026", statut: "En cours d'obtention", 
        lien: "assets/ICYBCISCO.pdf" }
    ],
  },

  /* ---------------- Formation ---------------- */
  formation: {
    etablissement: "CFA ITIS - INGETIS",
    promotion: "2025-2027",
    logoEcole: "assets/ecole.ingetis.jpg",
    photoSite: "assets/ecole.photoSite.jpg",
    technologies: ["Cisco Packet Tracer, Hyperviseur VMware Workstation Pro : Debian et Windows"],
    travauxPratiques: [
      { id: "tp-ec1", competences: ["B2.2", "B1.5"], titre: "COMPLET — TP DNS & DHCP", description: "l'adressage IP de toutes les cartes réseau des serveurs, la création de la ZRD et ZRI du DNS principal, la présence de la ZRD et ZRI dans le serveur DNS secondaire, la configuration du routage et de l'agent de relais dhcp, la présence de toutes les machines dans la zone de recherche directe et inversée, la configuration de LS1 et LS2 dans la DHCP principal, la configuration du basculement du DHCP, la preuve que le client ping www.google.fr à partir de LS1, la preuve que le client ping www.wikipedia.org à partir de LS2", lien: "assets/TP-EC1.pdf" },
     
        
    { id: "tp-ec2", competences: ["B2.1", "B2.2", "B1.5"], titre: "COMPLET — TP DHCP", description: "La configuration IP complète des serveur(IP, MSR, passerelle, DNS...), La configuration les étendues LS1 et LS3(nom, ip de début et de fin, bail, passerelle, DNS...), La configuration complète du routage( NAT, agent de relais DHCP...), La preuve que le serveur DHCP-1 ai accès à internet, La preuve que le client reçois bien les adresses IP avec les options dans chaque Lan segment, La preuve que le client ai accès à internet", lien: "assets/TP-EC2.pdf" },
     /* Pour un nouveau TP : ajoute un bloc avec un "id" unique et les codes du référentiel dans "competences" ;
        il apparaît alors dans la matrice de compétences (colonne TP) et dans le décompte des preuves. */
     { id: "tp-ec3", competences: ["B2.2"], titre: "COMPLET — TP CISCO/ROUTAGE RIP", description: "Voici un TP justifiant une architecture virtuelle sur Cisco Packet Tracer représentant un routage RIP", lien: "assets/TP-EC3.pdf" },
    /*  { id: "tp-ec4", competences: ["À compléter"], titre: "À compléter — TP réalisé", description: "À compléter", lien: "assets/TP-EC4.pdf" } */
    ],
    // Dépose ton dossier E5 au format PDF dans assets/ puis indique son chemin ici.
    // Exemple : fichier: "assets/epreuve-e5.pdf"
    epreuveE5: {
      titre: "Épreuve E5 — Dossier / support",
      description: "Retrouver en pièce jointe le document associé à mon épreuve E5.",
      fichier: "assets/E5.pdf",
    },
  },

  /* ---------------- Référentiel BTS SIO (à vérifier sur Éduscol) ---------------- */
  referentiel: {
    note: "Libellés basés sur le référentiel du BTS SIO (Éduscol)",
    blocs: [
      { id: "B1", titre: "Support et mise à disposition de services informatiques", competences: [
        { id: "B1.1", libelle: "Gérer le patrimoine informatique" },
        { id: "B1.2", libelle: "Répondre aux incidents et aux demandes d'assistance et d'évolution" },
        { id: "B1.3", libelle: "Développer la présence en ligne de l'organisation" },
        { id: "B1.4", libelle: "Travailler en mode projet" },
        { id: "B1.5", libelle: "Mettre à disposition des utilisateurs un service informatique" },
        { id: "B1.6", libelle: "Organiser son développement professionnel" }
      ]},
      { id: "B2", titre: "Administration des systèmes et des réseaux (option SISR)", competences: [
        { id: "B2.1", libelle: "Concevoir une solution d'infrastructure réseau" },
        { id: "B2.2", libelle: "Installer, tester et déployer une solution d'infrastructure réseau" },
        { id: "B2.3", libelle: "Exploiter, dépanner et superviser une solution d'infrastructure réseau" }
      ]},
      { id: "B3", titre: "Cybersécurité des services informatiques", competences: [
        { id: "B3.1", libelle: "Protéger les données à caractère personnel" },
        { id: "B3.2", libelle: "Préserver l'identité numérique de l'organisation" },
        { id: "B3.3", libelle: "Sécuriser les équipements et les usages des utilisateurs" },
        { id: "B3.4", libelle: "Garantir la disponibilité, l'intégrité et la confidentialité des services informatiques et des données de l'organisation face à des cyberattaques" },
        { id: "B3.5", libelle: "Assurer la cybersécurité d'une infrastructure réseau, d'un système, d'un service" }
      ]}
    ]
  },

  /* ---------------- Compétences ---------------- */
  competences: {
    // Niveaux : 0 Non évalué · 1 Découverte · 2 Application guidée · 3 Autonomie · 4 Maîtrise
    niveaux: {
       "B1.1" : 3,
       "B1.2" : 3,
       "B1.3" : 0,
       "B1.4" : 0,
       "B1.5" : 3,
       "B1.6" : 0,
       "B2.1" : 2,
       "B2.2" : 3,
       "B2.3" : 1,
       "B3.1" : 0,
       "B3.2" : 0,
       "B3.3" : 2,
       "B3.4" : 0,
       "B3.5" : 0
       
      // "B2.1": 2,
    },
    // Preuves supplémentaires hors projets/missions/docs : { "B2.1": [{ titre: "…", lien: "assets/…" }] }
    preuves: {},
    techniques: [
      { categorie: "Systèmes",       items: [
          { nom: "Windows Server (AD/DNS/DHCP)", niveau: 3 },
          { nom: "Stratégies de groupe (GPO)", niveau: 2 },
          { nom: "Linux (Debian)", niveau: 1 },
          { nom: "Gestion des droits, ACL", niveau: 1 },
                        ] },
      { categorie: "Réseaux",        items: [
          { nom: "TCP/IP, IPv4/IPv6 & subnetting", niveau: 3 },
          { nom: "VLAN, Trunk & routage inter-VLAN", niveau: 3 },
          { nom: "Routage (statique)", niveau: 3 },
          { nom: "Services réseau (DNS, DHCP, NAT)", niveau: 3 },
          { nom: "Pare-feu, ACL & VPN", niveau: 1 },
          { nom: "Diagnostic réseau ", niveau: 1 },
                        ] },
      { categorie: "Virtualisation", items: [
         // { nom: "À compléter", niveau: 0 }
          { nom: "VMware", niveau: 3 },
          { nom: "Gestion des VM (templates, snapshots, migration)", niveau: 3 },
          { nom: "Stockage virtuel (datastores, iSCSI / NFS)", niveau: 0 },
          { nom: "Réseaux virtuels (vSwitch & VLAN)", niveau: 3 },
                        ] },
      { categorie: "Sauvegarde",     items: [
         // { nom: "À compléter", niveau: 0 }
          { nom: "Veeam Backup & Replication", niveau: 0 },
          { nom: "Stratégies (3-2-1, complète, incrémentale)", niveau: 0 },
          { nom: "PRA / PCA (RPO & RTO)", niveau: 0 },
          { nom: "Restauration & tests de reprise", niveau: 0 },
                      ] },
      { categorie: "Cybersécurité",  items: [
          //{ nom: "À compléter", niveau: 0 }
          { nom: "Durcissement systèmes & gestion des patchs", niveau: 1 },
          { nom: "Pare-feu, segmentation & VPN", niveau: 1 },
          { nom: "Gestion des accès (MFA)", niveau: 2 },
          { nom: "Veille CVE, audit & bonnes pratiques ANSSI / RGPD", niveau: 2 },
                        ] },
      { categorie: "Supervision",    items: [
         // { nom: "À compléter", niveau: 0 }
          { nom: "Zabbix / Centreon", niveau: 0 },
          { nom: "Protocoles de collecte (SNMP, ICMP, agents)", niveau: 0 },
          { nom: "Suivi des métriques & seuils d'alerte", niveau: 0 },
          { nom: "Tableaux de bord & alerting (Grafana / mail)", niveau: 0 },
                        ] }
    ]
  },

  /* ---------------- Projets ---------------- */
  
projets: [
  {
    id: "projet-fil-rouge",
    titre: "INVENTAIRE DU PARC",
    type: "Projet fil rouge",
    periode: "2026/2027",

    contexte: "Dans le cadre de la gestion du parc informatique, certains équipements sont indiqués comme étant en stock dans l'inventaire alors qu'ils ne sont pas retrouvés lors de l'inventaire physique. Le croisement des informations physiques et logiques permet de détecter des anomalies, des erreurs de référencement et des écarts entre les données enregistrées et la situation réelle.",

    objectifs: [
      "Réaliser un inventaire physique et logique du parc informatique.",
      "Identifier les équipements présents, absents ou mal référencés.",
      "Comparer les données de l'inventaire avec le matériel réellement disponible.",
      "Détecter et corriger les anomalies constatées.",
      "Fiabiliser les informations relatives au parc informatique.",
      "Améliorer le suivi et la gestion du matériel informatique."
    ],

    problematique: "Comment garantir la fiabilité de l'inventaire du parc informatique en identifiant les écarts entre les équipements enregistrés dans le système et le matériel réellement présent dans le stock ?",

    environnement: "Entreprise d'IT composée d'un parc de postes de travail et de périphériques informatiques. Le projet repose sur le rapprochement des données d'inventaire logique avec les vérifications réalisées physiquement sur les équipements disponibles en stock.",

    materiel: [
      "Laptop/Desktop",
      "Étiquettes d'identification du matériel",
      "Accès au parc informatique",
      "Papier/crayon"
    ],

    logiciels: [
      "Tableur pour le traitement et la comparaison des données (EXCEL)",
      "Outil de gestion de l'inventaire informatique (ServiceNow, Intune, SCCM)",
    ],

    etapes: [
    {titre: "Analyse de l'inventaire existant",
       texte: "Consultation des données de l'inventaire informatique afin d'identifier les équipements enregistrés, leurs références, leurs numéros de série, leurs affectations et leur statut de disponibilité."},
    {titre: "Réalisation de l'inventaire physique",
       texte: "Vérification physique des équipements présents dans le stock. Relevé des références, numéros de série et caractéristiques permettant d'identifier chaque matériel."},
    {titre: "Croisement des données",
       texte: "Comparaison entre l'inventaire logique et l'inventaire physique afin de repérer les différences entre les informations enregistrées et les équipements réellement présents."},
    {titre: "Identification des anomalies",
       texte: "Repérage des équipements indiqués en stock mais introuvables physiquement, des matériels présents mais non enregistrés et des éventuelles erreurs de référencement ou d'affectation."},
    {titre: "Mise à jour de l'inventaire",
       texte: "Correction des informations après vérification des anomalies et actualisation des données de suivi du parc informatique, selon les procédures de gestion en vigueur."},
    {titre: "Vérification et bilan",
       texte: "Contrôle de la cohérence des données mises à jour et réalisation d'un bilan des anomalies identifiées afin d'améliorer la fiabilité de l'inventaire."}
    ],

    difficultes: [
      {probleme: "Certains équipements sont déclarés disponibles dans l'inventaire mais ne sont pas retrouvés physiquement.",
       solution: "Effectuer une vérification complémentaire des références, numéros de série, affectations et historiques de mouvements avant toute modification."},
      {probleme: "Des équipements peuvent être difficiles à identifier en raison d'informations manquantes ou incorrectes.",
       solution: "Utiliser les caractéristiques matérielles, les étiquettes et les numéros de série pour retrouver leur identification."},
      {probleme: "Les informations de l'inventaire logique ne correspondent pas toujours à la situation réelle du stock.",
       solution: "Réaliser un rapprochement systématique des deux inventaires et documenter les écarts constatés."}
    ],

    competences: ["B2.1", "B2.2","B1.1"],

    resultat: "Le projet a pour objectif d'obtenir un inventaire informatique plus fiable et cohérent avec la réalité du stock. Le rapprochement des données physiques et logiques permet d'identifier les anomalies, de faciliter leur correction et d'améliorer le suivi des équipements informatiques.",

    captures: [
      {src: "",
      legende: "Capture de l'inventaire logique du parc informatique."},
      {src: "",
       legende: "Photographie ou capture de l'inventaire physique des équipements."},
      {src: "",
       legende: "Tableau comparatif des écarts et des anomalies détectées."}
    ],

    schemas: [
      {src: "",
       legende: "Schéma du processus de rapprochement entre inventaire physique et logique."}
    ],

    documents: [
      {titre: "Tableau de suivi de l'inventaire du parc informatique",
       fichier: ""},
      {titre: "Compte rendu des anomalies détectées",
       fichier: ""}
    ],

    docsLies: []
  },
    
{
    id: "projet-cycle-vie-laptop",
    titre: "GESTION DU CYCLE DE VIE DES LAPTOPS",
    type: "Projet fil rouge",
    periode: "2026/2027",

    contexte: "Dans le cadre de la gestion du parc informatique, les laptops suivent un processus de vie composé de plusieurs étapes, depuis leur commande auprès des fournisseurs jusqu'à leur sortie définitive du parc. Chaque équipement doit être réceptionné, enregistré, préparé, affecté à un collaborateur puis suivi tout au long de son utilisation. Lorsqu'un matériel devient obsolète ou n'est plus utilisé, il doit faire l'objet d'une procédure de récupération et de traitement adaptée, pouvant aboutir à son blanchiment, à un don ou à une sortie du parc pour BROKE (matériel cassé ou irréparable). Une gestion rigoureuse de ce processus permet d'assurer la traçabilité des équipements, la sécurité des données et l'optimisation du parc informatique.",

    objectifs: [
      "Comprendre et suivre les différentes étapes du cycle de vie d'un laptop.",
      "Assurer le suivi des commandes et de la réception des équipements.",
      "Enregistrer les nouveaux laptops dans l'inventaire informatique (Master).",
      "Préparer et configurer les équipements avant leur mise à disposition.",
      "Assurer l'affectation des laptops aux collaborateurs.",
      "Suivre l'état du matériel et identifier les équipements obsolètes.",
      "Organiser la récupération des laptops en fin d'utilisation.",
      "Effectuer le blanchiment des données conformément aux procédures de sécurité.",
      "Identifier les équipements pouvant faire l'objet d'un don.",
      "Gérer la sortie du parc des équipements cassés ou irréparables (BROKE).",
      "Garantir la traçabilité des équipements de leur entrée à leur sortie du parc."
    ],

    problematique: "Comment assurer une gestion efficace et une traçabilité complète du cycle de vie des laptops, de leur commande jusqu'à leur sortie du parc, tout en garantissant la sécurité des données et une gestion adaptée des équipements obsolètes ?",

    environnement: "Entreprise disposant d'un parc informatique composé de laptops destinés aux collaborateurs. Le projet concerne le processus de gestion des équipements informatiques et implique les équipes chargées des commandes, de la réception, de l'enregistrement dans le Master, de la préparation, de l'affectation, du renouvellement et du traitement des équipements en fin de vie.",

    materiel: [
      "Laptops neufs ou reconditionnés",
      "Chargeurs et accessoires informatiques",
      "Étiquettes d'identification des équipements",
      "Matériel de préparation et de configuration",
      "Supports de stockage si nécessaires aux procédures de traitement",
      "Équipements récupérés en fin d'utilisation"
    ],

    logiciels: [
      "Excel pour le suivi des commandes et des équipements",
      "Outil de gestion de l'inventaire informatique (ServiceNow)",
      "Microsoft Intune pour l'enregistrement et la gestion des équipements",
      "SCCM pour le déploiement et la configuration des postes",
      "Active Directory / Entra ID pour la gestion des équipements et des utilisateurs",
      "Outil de blanchiment sécurisé des données selon les procédures de l'entreprise"
    ],

    etapes: [
      {titre: "Commande des laptops",
        texte: "Identification des besoins en équipements informatiques en fonction des demandes des collaborateurs, des nouveaux arrivants et des renouvellements prévus. Réalisation des commandes auprès des fournisseurs en précisant les modèles, les caractéristiques techniques et les quantités nécessaires. Suivi des commandes et des délais de livraison."
      },
      {titre: "Réception des équipements",
        texte: "Réception des laptops commandés et vérification de leur conformité avec la commande initiale. Contrôle des quantités, des références, des modèles et des numéros de série. Vérification de l'état physique des équipements et signalement des éventuelles anomalies ou erreurs de livraison."
      },
      {titre: "Enregistrement dans le Master",
        texte: "Enregistrement des nouveaux équipements dans le Master ou l'outil de gestion du parc informatique. Renseignement des informations nécessaires à leur identification : marque, modèle, numéro de série, référence, date de réception et caractéristiques techniques. Attribution d'un identifiant interne et mise à jour du stock afin de garantir la traçabilité du matériel."
      },
      {titre: "Préparation des laptops",
        texte: "Préparation technique des équipements avant leur affectation. Installation ou déploiement de l'image système de référence (Master), configuration du système d'exploitation, installation des logiciels professionnels, des pilotes et des mises à jour. Intégration dans l'environnement informatique de l'entreprise, application des politiques de sécurité et réalisation de tests de fonctionnement."
      },
      {titre: "Affectation aux collaborateurs",
        texte: "Attribution des laptops aux utilisateurs en fonction de leurs besoins professionnels. Association du numéro de série et de l'identifiant du matériel au collaborateur concerné dans l'outil de gestion du parc. Mise à jour du statut, de la localisation et de la date d'affectation. Remise de l'équipement et de ses accessoires à l'utilisateur."
      },
      {titre: "Suivi de l'utilisation et de l'obsolescence",
        texte: "Suivi régulier des équipements affectés afin d'évaluer leur ancienneté, leur état physique, leurs performances et leur conformité aux exigences techniques et de sécurité. Identification des laptops devenus obsolètes, trop anciens ou ne répondant plus aux besoins de l'entreprise. Planification de leur remplacement et organisation de leur récupération."
      },
      {titre: "Récupération des équipements",
        texte: "Récupération des laptops lors du départ d'un collaborateur, d'un changement de poste ou du renouvellement de son matériel. Vérification de la présence du laptop et de ses accessoires, contrôle de son état physique et mise à jour de son affectation dans l'inventaire. Orientation du matériel vers la procédure de traitement adaptée."
      },
      {titre: "Blanchiment des données",
        texte: "Réalisation d'une procédure d'effacement sécurisé des données présentes sur les laptops récupérés, conformément aux règles de sécurité et aux procédures internes de l'entreprise. Vérification de la bonne exécution du blanchiment et conservation d'une preuve ou d'une traçabilité de l'opération. Cette étape permet de protéger les données professionnelles et personnelles avant toute réutilisation, réaffectation ou sortie du parc."
      },
      {titre: "Gestion des dons",
        texte: "Identification des laptops encore fonctionnels et pouvant être valorisés par une procédure de don. Vérification de leur état matériel, de leur conformité aux critères définis par l'entreprise et de la réalisation du blanchiment des données. Préparation des équipements destinés au don et mise à jour de leur statut dans l'inventaire afin de tracer leur sortie du parc."
      },
      {titre: "Gestion des équipements BROKE",
        texte: "Identification des laptops cassés, défectueux ou irréparables après récupération et diagnostic. Évaluation de leur état afin de confirmer leur impossibilité de réutilisation. Enregistrement de leur statut BROKE dans l'outil de gestion du parc et réalisation des démarches de sortie, de réforme ou de recyclage conformément aux procédures de l'entreprise."},
      {titre: "Mise à jour et clôture du cycle de vie",
       texte: "Mise à jour définitive de l'inventaire informatique après le traitement du laptop. Vérification de la cohérence entre son statut, son affectation et son historique. Archivage des informations relatives à son parcours et clôture de son cycle de vie dans le parc informatique."}
    ],

    difficultes: [
      {probleme: "Les délais de livraison peuvent varier ou certains équipements peuvent être livrés avec des références incorrectes.",
        solution: "Effectuer un suivi des commandes et contrôler systématiquement les références, les quantités et les numéros de série à la réception."},
      {probleme: "Des informations peuvent être manquantes lors de l'enregistrement des laptops dans le Master.",
        solution: "Vérifier les étiquettes, les numéros de série et les caractéristiques techniques avant de valider l'enregistrement."},
      {probleme: "La préparation des laptops peut rencontrer des erreurs lors du déploiement du Master ou de l'installation des logiciels.",
        solution: "Utiliser une procédure de préparation standardisée et réaliser des tests de fonctionnement avant chaque affectation."},
      {probleme: "Les affectations peuvent ne pas être actualisées après le départ d'un collaborateur ou un changement de matériel.",
        solution: "Mettre à jour systématiquement l'inventaire lors de chaque mouvement et vérifier l'association entre le matériel et son utilisateur."},
      {probleme: "Certains laptops peuvent devenir obsolètes sans être identifiés à temps.",
        solution: "Mettre en place un suivi de l'ancienneté, des performances et de l'état des équipements afin d'anticiper leur renouvellement."},
      {probleme: "Les équipements récupérés peuvent contenir des données professionnelles ou personnelles.",
        solution: "Appliquer une procédure de blanchiment sécurisé et vérifier sa réalisation avant toute réutilisation ou sortie du parc."},
      {probleme: "Certains équipements récupérés peuvent être difficiles à orienter vers un don ou une sortie BROKE.",
        solution: "Réaliser un diagnostic matériel afin de déterminer si le laptop est réutilisable, éligible au don ou définitivement hors service."}
    ],

    competences: ["B1.1", "B1.4", "B1.5", "B2.2"],

    resultat: "Le projet a pour objectif de mettre en place un suivi complet et structuré du cycle de vie des laptops au sein de l'entreprise. De la commande à la sortie du parc, chaque étape permet d'assurer la traçabilité des équipements, de fiabiliser les informations de l'inventaire, d'améliorer la gestion des stocks et de garantir la sécurité des données. Le suivi de l'obsolescence et la mise en place de procédures de blanchiment, de don ou de sortie BROKE permettent également d'optimiser la gestion et la valorisation du matériel informatique.",

    captures: [
      {src: "",
        legende: "Capture du suivi des commandes et de la réception des laptops."},
      {src: "",
        legende: "Capture de l'enregistrement d'un laptop dans le Master."},
      {src: "",
        legende: "Capture de la préparation et du déploiement du Master sur un laptop."},
      {src: "",
        legende: "Capture de l'affectation d'un laptop à un collaborateur."},
      {src: "",
        legende: "Capture du suivi des équipements obsolètes."},
      {src: "",
        legende: "Capture de la procédure de blanchiment des données."},
      {src: "",
        legende: "Capture du suivi des laptops destinés au don ou déclarés BROKE."}
    ],

    schemas: [
      {src: "",
        legende: "Schéma global du cycle de vie d'un laptop, de la commande jusqu'au don ou à la sortie BROKE."}
    ],

    documents: [
      {titre: "Tableau de suivi des commandes et des réceptions",
        fichier: ""},
      {titre: "Tableau de suivi des laptops dans le Master",
        fichier: ""},
      {titre: "Procédure de préparation et d'affectation des laptops",
        fichier: ""},
      {titre: "Tableau de suivi de l'obsolescence des équipements",
        fichier: ""},
      {titre: "Procédure de blanchiment sécurisé des données",
        fichier: ""},
      {titre: "Fiche de suivi des dons et des équipements BROKE",
        fichier: ""}
    ],

    docsLies: []
  }

],


  /* ---------------- Alternance ---------------- */
  alternance: {
    logo: "assets/alternance.logo.png",
    photoSite: "assets/alternance.photoSite.jpg",
    periode: "2025-2027",
    entreprise: {
      nom: "Helpline by everience",
      secteur: "DSI - Proximité",
      taille: "+ 4000 collaborateurs",
      site: "Siège - Nanterre",
      presentation: "Helpline by Everience est une ESN française leader dans le support informatique et l'infogérance de poste de travail. Fondée en 1994 sous le nom d'Helpline, elle intègre le groupe européen Everience en 2021. Ses activités principales couvrent le Service Desk (assistance à distance), le support de proximité (interventions sur site et gestion de parc) et le conseil en solutions ITSM (ServiceNow, GLPI). Présent dans plusieurs pays d'Europe avec plusieurs milliers de collaborateurs, le groupe accompagne principalement de grands comptes (banque, assurance, industrie, secteur public)."
    },
    service: {
      organisation: "Notre DSI est composée de plusieurs services : La messagerie, l'infrastructure, les developpeurs, la SSI, les admins systèmes et enfin le service dans lequel je suis : la proximité ! ",
      tuteur: "Sébastien THEUREL"
    },
    environnement: {
      infrastructure: "Architecture hybride reposant sur des contrôleurs de domaine locaux (Active Directory) couplés au Cloud (Intune) pour la gestion des identités, des droits et du parc.",
      materiel: ["Un poste de travail technicien (laptop avec droit admin, téléphone etc.)","Kit de tournevis de précision","Adaptateurs multiples (USB-C vers RJ45, HDMI, VGA, DisplayPort)","Clés USB bootables (master, blanchiment)","Un parc informatique (laptop, desktop)","Une flotte mobile", "Des imprimantes : Imprimantes réseau, copieurs multifonctions, imprimantes d'étiquettes (Zebra, Dymo)","Salles de réunion : Écrans interactifs, vidéoprojecteurs, pieuvres téléphoniques","Baie de brassage"],
      logiciels: ["Intune","Ad","ServiceNow","Teams","Outlook","Tanium","Suite Office","SCCM","Knox","Netskop","Crowdstrike"]
    },
    problemes: [
        { probleme: "Echo dans le casque de l'utilisateur (la voix, les bruits du clavier résonnent). Le soucis persiste malgré le changement avec un nouveau casque et le redémarrage du PC. Cela s'accompagne de nombreuses coupures du micro sur Teams.", 
    solution: "Accès aux paramètres avancés du son via le Panneau de configuration (après s'etre connecté avec les identifiants Admin) : Windows (Son > Enregistrement > Propriétés du microphone) pour décocher l'option « Écouter cet appareil » et désactiver le retour/sortie micro associé." },
        { probleme: "L'utilisateur parvient à allumer son laptop mais l'écran reste noir, les voyants s'allument le ventilateur aussi signe qu'il est bien allumé mais aucun rétroéclairage ou image a l'écran.", 
    solution: "Reset ATX effectué mais sans succès sur la manipulation. Le soucis à été résolu par un pin reset. Des mises a jour on été conseillées.(Windows & BIOS)" }],
   
    competencesAcquises: ["Effectuer tests croisés","Prevenir la recidive des incidents","Diagnostiquer","Tester et tracer"],
    bilan: ""
    
  },

  /* ---------------- Missions / situations professionnelles ---------------- */
  categoriesMissions: [
    "Administration systèmes", "Administration réseau", "Gestion des utilisateurs et des droits",
    "Active Directory", "Gestion des serveurs", "Virtualisation", "Sauvegarde et restauration",
    "Déploiement et maintenance", "Cybersécurité", "Support informatique", "Gestion des incidents"
  ],
  missions: [
 
   {
  id: "modele-deploiment-et-maintenance",
  statut: "Complet",
  categorie: "Déploiement et maintenance",
  titre: "Message BIOS : Fan Error, Press Esc to startup with limited performance.",
  date: "10/07/2026",
  contexte: "Le système détecte un problème avec le ventilateur (CPU ou système de refroidissement). L'ordinateur peut démarrer en appuyant sur Esc, mais les performances sont limitées. Il est donc impossible de travailler avec.",
  demande: "Rendre le poste de l'utilisateur opérationnel rapidement.",
  actions: ["Vérification de l'état des connecteurs", 
    "Nettoyage du ventilateur", 
    "Tentative de redémarrage : sans succès.",
    "Remplacement du ventilateur avec celui d'un de nos postes hors service (le PC portable étant hors garantie, une intervention du fabriquant n'était pas envisageable)"],
  outils: ["Tournevis","ServiceNow"],
  difficulte: "Facile",
  solution: "Ventilateur remplacé.",
  resultat: "Poste opérationnel",
  competences: ["B1.2","B1.1"],
  preuves: [{ titre: "INC0109361", lien: "assets/preuve.inc0109361.png" }]
},
{
  id: "modele-support-informatique",
  statut: "Complet",
  categorie: "Support informatique",
  titre: "Accès OneDrive bloqué sur téléphone professionnel.",
  date: "10/07/2026",
  contexte: "Suite au changement de mot de passe AD, OneDrive est bloqué sur le téléphone professionnel (redémarrage et vidage du cache inefficaces). L'utilisateur demande à désinstaller/réinstaller l'application (option non visible) et précise que Teams et Outlook fonctionnent normalement.",
  demande: "Débloquer l'accès à OneDrive.",
  actions: ["Prise de contact avec l'utilisateur", 
            "Demande de synchronisation de son téléphone via l'application : Portail d'entreprise.", 
            "Le collaborateur avait déjà effectué cette manipulation (à également vidé le cache).", 
            "Réinitialisation et réinstallation via Intune",
             "L'incident s'est résolu lorsque l'utilisateur a connecté son compte au Play Store."],
  outils: ["Intune"],
  difficulte: "Moyen",
  solution: "Réinitialisation à distance via Intune et connexion d'un compte sur le Play Store.",
  resultat: "OneDrive opérationnel",
  competences: ["B1.2","B1.5"],
  preuves: [{ titre: "INC0104134", lien: "assets/preuve.inc0104134.png" }]
},
{
 id: "modele-deploiment-et-maintenance",
  statut: "Complet",
  categorie: "Déploiement et maintenance",
  titre: "Dysfonctionnement de touches sur le clavier.",
  date: "22/07/2026",
  contexte: "L'utilisateur signale que les touches Entrée et Retour arrière (Backspace) du clavier intégré de son Laptop ne répondent plus correctement ou nécessitent un appui prolongé/fort pour être prises en compte, ce qui dégrade son utilisation quotidienne.",
  demande: "Rétablir un moyen de saisie fonctionnel.",
  actions: [
    "Prise en compte de l'incident et diagnostic matériel du clavier intégré (donc les touches Entrée et Retour arrière).",
    "Vérification de la garantie du laptop : la garantie est expirée.",
    "Constat de non-conformité matérielle aux critères de sécurité actuels du parc (poste obsolète ne justifiant pas necessairement une réparation dans la mesure ou il sera soit recyclé en don/broke).",
    "Préparation et attribution d'un nouveau Laptop conforme au référentiel de sécurité."
  ],
  outils: ["ServiceNow", "Intune","Nouveau Laptop","Lenovo Diagnostics","Diagnostics BIOS"],
  difficulte: "Facile",
  solution: "Remplacement complet du PC portable par un modèle conforme aux critères de sécurité du parc.",
  resultat: "Poste opérationnel et sécurisé",
  competences: ["B1.2","B1.1","B1.5","B3.3"],
  preuves: [{ titre: "INC0109785", lien: "assets/preuve.inc0109785.png" }]
},
    {
  id: "modele-active-directory",
  statut: "Complet",
  categorie: "Active Directory",
  titre: "Échec de première connexion au domaine (absence de droits VPN)",
  date: "22/10/2026",
  contexte: "Lors de la procédure de première connexion d'un poste Helpline, le rattachement au domaine échoue à distance. Le contrôle dans Active Directory révèle que le compte utilisateur ne dispose pas des droits VPN requis pour joindre le domaine en télétravail.",
  demande: "Finaliser la première connexion au domaine et rendre la session utilisateur opérationnelle.",
  actions: [
    "Vérification de l'identité de l'utilisateur et contrôle de ses identifiants de connexion Windows.",
    "Ouverture d'une session avec le compte administrateur local et exécution de la procédure de première connexion d'un poste Helpline.",
    "Diagnostic de l'échec de jonction au domaine et vérification des habilitations dans Active Directory (absence des droits VPN).",
    "Communication du numéro de ticket via Teams et planification d'un passage sur site le 22/10/2026 pour un raccordement filaire au réseau interne.",
    "Changement du mot de passe utilisateur et connexion du poste en filaire (câblé) au réseau de l'entreprise lors de la venue sur site."
  ],
  outils: ["Active Directory", "Teams", "ServiceNow"],
  difficulte: "Moyen",
  solution: "Réinitialisation du mot de passe utilisateur et raccordement filaire du poste au réseau local sur site pour valider l'authentification au domaine.",
  resultat: "Poste rattaché au domaine et session utilisateur opérationnelle",
  competences: ["B1.2","B1.1","B2.3"],
  preuves: [{ titre: "INC0112654", lien: "assets/preuve.inc0112654.png" }]
},
{
  id: "modele-Gestion-des-utilisateurs-et-des-droits",
  statut: "Complet",
  categorie: "Gestion des utilisateurs et des droits",
  titre: "Première connexion hors réseau et génération du mot de passe administrateur temporaire.",
  date: "04/12/2026",
  contexte: "Lors de la première connexion d'un utilisateur sur un nouveau poste situé hors du réseau Helpline (sur un plateau client).",
  demande: "Permettre la première connexion de l'utilisateur sur son nouveau poste à distance (donc hors réseau Helpline).",
  actions: [
    "Communication des identifiants d'un compte administrateur local pour permettre l'ouverture d'une première session Windows hors du domaine.",
    "Accompagnement de l'utilisateur pour établir la connexion VPN depuis la session locale afin de joindre le réseau de l'entreprise.",
    "Validation de l'authentification au domaine et ouverture de la session nominative de l'utilisateur."
  ],
  outils: ["Intune", "FortiClient VPN", "Active Directory", "ServiceNow"],
  difficulte: "Moyen",
  solution: "Ouverture d'une session via un compte administrateur local puis connexion au VPN pour joindre le domaine et authentifier le compte utilisateur.",
  resultat: "Poste rattaché au domaine et session utilisateur opérationnelle",
  competences: ["B1.2", "B1.5", "B2.2"],
  preuves: [{ titre: "INC0112855", lien: "assets/preuve.inc0112855.png" }]
},

  ],

  /* ---------------- Veille technologique : NIS 2 ----------------
     Tout ce bloc est modifiable sans toucher au code de la page :
       - sujet / problematique / objectifs / methodes / perimetre : encart « Présentation »
       - rss        : réglages du lecteur de flux (intervalle, archive, proxy éventuel)
       - sources    : flux RSS surveillés (ajoute, désactive ou remplace une source ici)
       - analyses   : TES analyses personnelles. Elles sont écrites ici (et non dans le flux),
                      donc jamais effacées par une actualisation du flux RSS.
       - ressources : textes et organismes de référence
     --------------------------------------------------------------- */
  veille: {
    sujet: "NIS 2 – Le renforcement des obligations de cybersécurité des entreprises",
    problematique: "Comment la directive européenne NIS 2 transforme-t-elle les obligations des entreprises en matière de cybersécurité et quelles mesures techniques doivent-elles mettre en place pour assurer leur conformité ?",
    presentation: "La directive (UE) 2022/2555, dite NIS 2, remplace la directive NIS de 2016. Elle élargit le nombre de secteurs et d'entités concernés, impose des mesures minimales de gestion des risques, un délai strict de déclaration des incidents et engage la responsabilité des dirigeants. Pour un technicien SISR, elle se traduit concrètement dans l'infrastructure : annuaire Active Directory, droits d'accès, réseau, sauvegardes, supervision et gestion des vulnérabilités.",
    objectifs: [
      "Suivre l'avancement de NIS 2 et de sa transposition en droit français.",
      "Relier chaque exigence réglementaire à une mesure technique qui pourrait se reporter à un contexte professionnel"
    ],
    methodes: [
      "Flux RSS d'organismes officiels (ANSSI, CERT-FR, CNIL) et d'une source de presse spécialisée, agrégés par le lecteur de cette page.",
      "Tri automatique par catégorie, détection des doublons entre sources et filtres (source, thématique, mots-clés).",
      "Lecture des textes officiels (EUR-Lex, sites de l'ANSSI et de la CNIL) pour vérifier chaque information importante.",
      "Rédaction d'analyses structurées : contexte, information, enjeux techniques et juridiques, conséquences, recommandations."
    ],
    perimetre: {
      technique: [
        "Sécurisation des infrastructures et Active Directory (administration, durcissement)",
        "Gestion des habilitations et des comptes à privilèges",
        "Segmentation réseau et filtrage",
        "Authentification multifacteur",
        "Supervision et journalisation",
        "Gestion des vulnérabilités et des correctifs",
        "Réponse aux incidents"
      ],
      juridique: [
        "Directive NIS 2 : entités essentielles et importantes",
        "Obligations de gestion des risques et de notification",
        "Responsabilité des organes de direction",
        "Déclaration des incidents (alerte précoce, notification, rapport final)",
        "Rôle de l'ANSSI : autorité nationale, contrôle, accompagnement",
        "Articulation avec le RGPD (notification à la CNIL)"
      ]
    },

    /* Réglages du lecteur RSS */
    rss: {
      intervalleMinutes: 30,        // actualisation automatique tant que la page Veille est ouverte
      delaiMaxSecondes: 12,         // abandon d'une source trop lente
      maxParSource: 30,             // nombre d'articles gardés par source
      maxAgeJours: 365,             // les articles plus anciens ne sont pas affichés
      snapshot: "data/veille.json", // archive locale générée par scripts/update-veille.mjs (voir README)
      proxy: ""                     // URL de TON proxy RSS (ex. Cloudflare Worker, voir scripts/rss-proxy-worker.js). Vide = lecture directe
    },

    categories: ["Réglementation", "Vulnérabilité", "Infrastructure", "Incident", "Cybersécurité"],

    /* Sources surveillées.
       url         : flux principal
       urlsSecours : flux de remplacement essayés dans l'ordre si le principal échoue
       categorie   : catégorie par défaut si aucun mot-clé ne tranche
       actif       : false pour mettre une source en pause sans la supprimer */
    sources: [
      { id: "anssi", nom: "ANSSI", site: "https://cyber.gouv.fr/", type: "Autorité nationale",
        url: "https://cyber.gouv.fr/actualites/rss/", urlsSecours: ["https://cyber.gouv.fr/actualites/atom/"], categorie: "Cybersécurité", actif: true },
      { id: "certfr", nom: "CERT-FR (alertes et avis)", site: "https://cert.cyber.gouv.fr/", type: "Autorité nationale",
        url: "https://www.cert.ssi.gouv.fr/feed/", urlsSecours: ["https://cert.cyber.gouv.fr/alerte/feed/"], categorie: "Vulnérabilité", actif: true },
      { id: "certfr-cti", nom: "CERT-FR (menaces et incidents)", site: "https://cert.cyber.gouv.fr/cti/", type: "Autorité nationale",
        url: "https://cert.cyber.gouv.fr/cti/feed/", urlsSecours: [], categorie: "Incident", actif: true },
      { id: "cnil", nom: "CNIL", site: "https://www.cnil.fr/", type: "Autorité de protection des données",
        url: "https://www.cnil.fr/fr/rss.xml", urlsSecours: [], categorie: "Réglementation", actif: true },
      { id: "lmi", nom: "LeMondeInformatique — Sécurité", site: "https://www.lemondeinformatique.fr/securite/", type: "Presse spécialisée",
        url: "https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml", urlsSecours: [], categorie: "Cybersécurité", actif: true }
    ],

    /* Analyses personnelles.
       Pour en ajouter une : copie un bloc { ... }, change "id", remplis les champs,
       puis supprime la ligne `brouillon: true` quand le texte est relu et reformulé avec tes mots.
       Les champs enjeuxTechniques, consequences et recommandations sont des listes. */
    analyses: [
      {
        id: "nis2-vue-ensemble",
       // brouillon: true,   // ← analyse de départ rédigée à partir des textes officiels : à relire, vérifier et reformuler. Supprime cette ligne ensuite.
        date: "2026-12-05",
        titre: "NIS 2 : ce que la directive change pour la cybersécurité d'une entreprise",
        source: "Directive (UE) 2022/2555 (EUR-Lex) et page NIS 2 de l'ANSSI",
        url: "https://cyber.gouv.fr/la-directive-nis-2",
        tags: ["NIS 2", "Conformité", "ANSSI"],
        contexte: "La directive NIS 2 a été publiée en décembre 2022 et remplace la directive NIS de 2016. Les États membres devaient la transposer avant le 17 octobre 2024. En France, la transposition passe par le projet de loi « Résilience » : d'après un suivi daté du 18 novembre 2026, il a été adopté en première lecture par l'Assemblée nationale le 17 novembre 2026, la suite (commission mixte paritaire, promulgation, décrets) restant à venir. À revérifier sur le dossier législatif officiel avant de présenter cette analyse.",
        information: "NIS 2 distingue des entités « essentielles » et « importantes » dans des secteurs critiques (énergie, transports, santé, eau, numérique, administrations, etc.) et leur impose : des mesures de gestion des risques (article 21), une notification des incidents significatifs (alerte précoce sous 24 h, notification sous 72 h, rapport final sous un mois, article 23) et l'approbation puis le suivi de ces mesures par les organes de direction (article 20). Les sanctions peuvent atteindre 10 M€ ou 2 % du chiffre d'affaires mondial pour les entités essentielles, 7 M€ ou 1,4 % pour les entités importantes (article 34).",
        enjeuxTechniques: [
          "Active Directory : séparer les comptes d'administration des comptes courants, limiter le nombre d'administrateurs du domaine, durcir les contrôleurs de domaine.",
          "Habilitations : appliquer le moindre privilège, revoir régulièrement les droits et supprimer les comptes inutilisés.",
          "Réseau : segmenter (VLAN, zones), filtrer les flux entre zones et isoler les équipements d'administration.",
          "Sauvegardes : copies hors ligne ou immuables, tests de restauration documentés.",
          "Authentification multifacteur, en priorité sur les accès distants et les comptes à privilèges.",
          "Supervision : journaliser, centraliser les logs et détecter les comportements anormaux.",
          "Vulnérabilités : inventaire des actifs, suivi des alertes (CERT-FR), correctifs priorisés.",
          "Incidents : procédure de détection, de qualification et de déclaration, avec les contacts à prévenir."
        ],
        enjeuxJuridiques: "Les dirigeants ne peuvent plus déléguer la cybersécurité sans la superviser : ils doivent approuver les mesures, suivre leur mise en œuvre et se former, et ils peuvent être tenus pour responsables en cas de manquement. Le délai de 24 h pour l'alerte précoce impose une procédure prête à l'avance. L'ANSSI, autorité nationale compétente en France, accompagne les entités et pourra les contrôler. Un même incident peut aussi constituer une violation de données personnelles : la notification à la CNIL dans les 72 h (article 33 du RGPD) s'ajoute alors à celle prévue par NIS 2, avec des destinataires et des finalités différents.",
        consequences: [
          "Obligation de prouver la conformité : politiques, inventaires, journaux et comptes rendus de tests doivent être conservés.",
          "Charge nouvelle pour les équipes IT : les mesures deviennent des exigences contrôlables, plus seulement des bonnes pratiques.",
          "Risque de sanctions financières et d'atteinte à l'image en cas d'incident mal géré.",
          "Les sous-traitants et prestataires informatiques seront davantage interrogés sur leur propre niveau de sécurité (chaîne d'approvisionnement)."
        ],
        recommandations: [
          "Commencer par déterminer si l'entreprise est concernée (secteur, taille) à l'aide du simulateur MonEspaceNIS2 de l'ANSSI.",
          "Réaliser un état des lieux : inventaire des actifs, cartographie réseau, revue des comptes à privilèges de l'Active Directory.",
          "Mettre en place en priorité la MFA, des sauvegardes testées et la centralisation des journaux.",
          "Rédiger et tester une procédure de réponse à incident avec la chaîne de déclaration (ANSSI, CNIL si données personnelles).",
          "S'appuyer sur le référentiel ReCyF de l'ANSSI pour structurer le plan d'action et en garder la preuve."
        ]
      }
      /* ---- MODÈLE À COPIER (retire les marqueurs de commentaire autour du bloc ; la virgule en tête sépare du bloc précédent) ----
      ,{
        id: "mon-analyse-2",
        statut: "a-completer",
        date: "À compléter",
        titre: "À compléter — titre de l'actualité analysée",
        source: "À compléter",
        url: "",
        tags: [],
        contexte: "À compléter — dans quelles circonstances cette information apparaît.",
        information: "À compléter — l'information principale en quelques lignes.",
        enjeuxTechniques: ["À compléter"],
        enjeuxJuridiques: "À compléter",
        consequences: ["À compléter"],
        recommandations: ["À compléter"]
      }
      ---- FIN DU MODÈLE ---- */
    ],

    /* Textes et organismes de référence */
    ressources: [
      { nom: "Directive NIS 2", type: "Texte européen", role: "Directive (UE) 2022/2555 : niveau élevé commun de cybersécurité dans l'Union. Définit les entités concernées, les mesures de gestion des risques, la notification des incidents et les sanctions.",
        liens: [{ label: "Texte officiel (EUR-Lex)", url: "https://eur-lex.europa.eu/eli/dir/2022/2555/oj" }, { label: "NIS 2 sur le site de l'ANSSI", url: "https://cyber.gouv.fr/la-directive-nis-2" }] },
      { nom: "RGPD", type: "Texte européen", role: "Règlement (UE) 2016/679 : protection des données personnelles. Impose notamment la sécurité des traitements et la notification des violations de données à la CNIL sous 72 h.",
        liens: [{ label: "Texte officiel (EUR-Lex)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" }, { label: "Le RGPD sur cnil.fr", url: "https://www.cnil.fr/fr/reglement-europeen-protection-donnees" }] },
      { nom: "ANSSI", type: "Autorité nationale", role: "Agence nationale de la sécurité des systèmes d'information : autorité nationale NIS 2 en France, accompagne et contrôle les entités, publie guides et référentiels (dont ReCyF).",
        liens: [{ label: "Site de l'ANSSI", url: "https://cyber.gouv.fr/" }, { label: "MonEspaceNIS2", url: "https://monespacenis2.cyber.gouv.fr/" }] },
      { nom: "CERT-FR", type: "Centre de veille", role: "Centre gouvernemental de veille, d'alerte et de réponse aux attaques informatiques, rattaché à l'ANSSI. Publie alertes, avis de sécurité et rapports de menace.",
        liens: [{ label: "Site du CERT-FR", url: "https://cert.cyber.gouv.fr/" }] },
      { nom: "CNIL", type: "Autorité de protection des données", role: "Commission nationale de l'informatique et des libertés : veille au respect du RGPD, reçoit les notifications de violation de données et peut sanctionner.",
        liens: [{ label: "Site de la CNIL", url: "https://www.cnil.fr/" }] },
      { nom: "ENISA", type: "Agence européenne", role: "Agence de l'Union européenne pour la cybersécurité : analyse des menaces, soutien aux États membres, coopération (réseau CSIRTs, NIS Cooperation Group).",
        liens: [{ label: "Site de l'ENISA", url: "https://www.enisa.europa.eu/" }] },
      { nom: "Cyber Resilience Act", type: "Texte européen", role: "Règlement (UE) 2024/2847 : exigences de cybersécurité pour les produits comportant des éléments numériques (fabricants, importateurs, distributeurs), dont une obligation de signaler les vulnérabilités activement exploitées.",
        liens: [{ label: "Texte officiel (EUR-Lex)", url: "https://eur-lex.europa.eu/eli/reg/2024/2847/oj" }, { label: "Obligations de signalement (Commission européenne)", url: "https://digital-strategy.ec.europa.eu/en/policies/cra-reporting" }] }
    ]
  },

  /* ---------------- Documentation technique ---------------- */
  categoriesDocs: ["Systèmes", "Réseaux", "Cybersécurité", "Virtualisation", "Sauvegarde", "Administration"],
  docs: [
   /* {
      id: "modele-documentation",
      statut: "a-completer",
      titre: "À compléter — titre de la procédure",
      categorie: "Systèmes",
      description: "À compléter — description courte.",
      objectif: "À compléter",
      prerequis: ["À compléter"],
      etapes: [
        { titre: "À compléter — étape 1", texte: "À compléter", commande: "", capture: "" }
      ],
      resultat: "À compléter — résultat attendu.",
      competences: ["B2.2"],
      pdf: ""                                      // ex. "assets/docs/ma-procedure.pdf"
    }, */
    {
      id: "DOC-001",
      statut: "complet",
      titre: "PROCSYS1 - Installation et configuration d'un poste Windows 11",
      categorie: "Systèmes",
      description: "Procédure technique détaillant la préparation, le déploiement et la configuration complète d'un poste de travail Windows 11, comparant l'approche industrielle en entreprise (masterisation PXE) et l'environnement de test en laboratoire BTS (intégration Active Directory et GPO).",
      objectif: "Livrer un poste client sécurisé, configuré et immédiatement opérationnel pour l'utilisateur final, tout en validant la bonne application des stratégies de groupe (GPO) et des outils métiers.",
      prerequis: [
        "En entreprise : suppression préalable de l'ancien poste dans l'Active Directory (AD) et SCCM, clé USB de démarrage (master), alimentation secteur et connexion réseau filaire (Ethernet) actives.",
        "En laboratoire BTS : hyperviseur opérationnel (ex. VMware), infrastructure serveur fonctionnelle (contrôleur de domaine AD, DNS, DHCP et routage) et machine virtuelle cliente vierge."
      ],
      etapes: [
        { titre: "étape 1", texte: "Préparation et démarrage", commande: "", capture: "" },
        { titre: "étape 2", texte: "Déploiement et configuration système", commande: "", capture: "" },
        { titre: "étape 3", texte: "Post-déploiement et validation", commande: "", capture: "" }
      ],
      resultat: "Poste client opérationnel, sécurisé (chiffrement actif et paramètres conformes) et intégré à l'environnement cible, avec les applications nécessaires installées et les stratégies de groupe (GPO) correctement appliquées.",
      competences: ["B1.1","B1.5","B2.2","B3.3"],
      pdf: "assets/PROCEDURE - SYS1.pdf",
    },
    {
      id: "DOC002",
      statut: "complet",
      titre: "PROCRES1 - Configuration d'une adresse IP statique sous Windows",
      categorie: "Réseaux",
      description: "Procédure visant à attribuer manuellement une adresse IP fixe, un masque de sous-réseau, une passerelle et des serveurs DNS sur un poste ou serveur Windows, en entreprise comme en laboratoire.",
      objectif: "Garantir qu'une machine conserve une adresse réseau fixe et joignable (serveur, équipement réseau ou poste de test/administration) sans dépendre d'un renouvellement de bail DHCP.",
      prerequis: ["Droits administrateur local ou domaine sur la machine Windows, carte réseau active connectée au réseau cible, et plan d'adressage défini (IP libre, masque, passerelle, DNS)."],
      etapes: [
        { titre: "etape 1", texte: "Accéder aux paramètres réseau", commande: "", capture: "" },
        { titre: "etape 2", texte: "Saisir l'adressage statique", commande: "", capture: "" },
        { titre: "etape 3", texte: "Vérifier la configuration et la connectivité", commande: "", capture: "" },
      ],
      resultat: "Obtenir une adresse statique",
      competences: ["B2.2","B1.5","B3.3"],
      pdf: "assets/PROCEDURE - RES1.pdf",
    },
     /* {
  id: "DOC003",
  statut: "complet",
  titre: "PROCRES1 - Configuration d'un serveur DNS secondaire sous Windows Server",
  categorie: "Réseaux",
  description: "Procédure visant à configurer un serveur DNS secondaire sous Windows Server afin d'assurer la continuité du service DNS en entreprise comme en laboratoire.",
  objectif: "Garantir la disponibilité du service DNS en cas d'indisponibilité du serveur DNS principal.",
  prerequis: ["Droits administrateur sur les serveurs Windows, cartes réseau actives connectées au réseau cible, adresses IP fixes configurées et serveur DNS principal opérationnel."],
  etapes: [
    { titre: "etape 1", texte: "Accéder aux paramètres réseau", commande: "", capture: "" },
    { titre: "etape 2", texte: "Saisir l'adressage statique", commande: "", capture: "" },
    { titre: "etape 3", texte: "Vérifier la configuration et la connectivité", commande: "", capture: "" },
  ],
  resultat: "Mettre en place un serveur DNS secondaire afin d'améliorer la disponibilité du service de résolution de noms.",
  competences: ["B2.2","B1.5","B3.3"],
  pdf: ""
}, */
  ]
};
