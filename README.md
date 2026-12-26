# Bataille de dinosaures

Jeu de stratégie tactique en 3D pixel art : chasseurs contre dinosaures. On peut aussi partir en chasse à pied, en première ou troisième personne.

Pour jouer, ouvrir `index.html` dans un navigateur récent. Aucune installation.

| Fichier | Contenu |
|---|---|
| `js/01-rendu.js` | rendu basse résolution, palette, caméra |
| `js/02-terrain.js` | cartes, chemins, ponts, grottes, feu, météo |
| `js/03-modeles.js`, `04-unites.js` | modèles, fiches des unités, coûts, capacités |
| `js/03b-dinos.js` | anatomie des dinosaures terrestres, en deux niveaux de détail |
| `js/05-sons.js`, `06-effets.js` | sons synthétisés, musique, particules |
| `js/07-simulation.js` | déplacements, tirs, moral, embuscade |
| `js/07b-anim.js` | animation des dinosaures : marche, poids, morsure, douleur, repos, mort |
| `js/08-ia.js`, `09-modes.js` | général adverse, renforts, modes, événements |
| `js/09b-ruses.js` | ruses d'embuscade, champs de vision |
| `js/10-campagne.js` | sauvegarde, succès, campagne, défi du jour |
| `js/10b-veterans.js` | traits, séquelles, liens, ennemis jurés |
| `js/13a-territoire.js` | grands territoires de chasse (200 m), lieux à découvrir, carte |
| `js/13b-chasse.js`, `13c-chasse-vue.js` | chasse à pied : règles, armes, animaux, puis caméra, commandes, écrans |
| `js/13d-pistage.js` | empreintes, appeau, appâts, pièges, cycle jour et nuit |
| `js/13e-recit.js` | personnages, chapitres, carnet, dialogues |
| `js/13f-port.js` | tenues, quêtes, 4x4, veillées, livre deux |
| `js/13g-humour.js` | compagnon, visites au camp, réactions, saynètes, bestiaire |
| `js/13h-confort.js` | icônes, cartes de choix, commandes modifiables, options, bruits écrits, première chasse guidée |
| `js/13i-impacts.js` | organes, protections, ricochets, hémorragies, boiterie |
| `outils/verrou.js` | fabrique la page qui chiffre le jeu par mot de passe, vérifiée par `tests/verrou.js` |
| `js/13j-armurerie.js` | calibres, munitions, optique, canon, crosse, apparence, achats |
| `js/13k-groupes.js` | meutes, troupeaux, petits, intimidation, charognards, cris |
| `js/13l-geologie.js` | affleurements et coupes, sols, plantes du Mésozoïque |
| `js/13m-armes.js` | modèles des dix armes, icônes, achat et conseils |
| `js/13n-mineraux.js` | poches de minéraux, sac, stand de Géode, vente |
| `js/13o-son.js` | voix des espèces, armes, pas, ambiance, cœur et souffle, parole, sonothèque |
| `js/13p-carcasses.js` | carcasses : examen, prélèvements, chambre froide, vente |
| `js/13q-equipe.js` | Plats de Jonah, morceaux de Lucas, courrier à moto (radio) |
| `js/13r-telephone.js` | téléphone : manette visible, plein écran, qualité graphique, écran allégé |
| `js/13s-secrets.js` | rencontres cachées, foin, pierre et chantiers de Larry |
| `js/13t-reperes.js` | un repère géant par territoire |
| `js/13u-reliques.js` | douze reliques à ramasser : l'histoire de l'île |
| `js/13v-effets.js` | eau animée, vent dans la végétation, yeux dans la nuit |
| `js/11` à `14` | interface, commandes, éditeur, boucle |

Version anglaise : `en/` est fabriqué par `node outils/anglais/traduit.js` à partir du français, de `outils/anglais/dico.json` et de `regles.js`. Ne rien corriger dans `en/`.

Version PC : `outils/pc/fabrique.js` emballe le jeu dans une fenêtre Electron, pour Windows et Linux (le mode d'emploi est en tête du fichier). La sauvegarde est un vrai fichier, `sauvegarde.json`, dans `%APPDATA%\BatailleDeDinosaures` sous Windows et `~/.config/BatailleDeDinosaures` sous Linux : c'est le dossier à indiquer à Steam pour la sauvegarde en ligne. Vérification : `xvfb-run -a node tests/pc.js <dossier linux-x64>`. Les exécutables ne se rangent pas dans le dépôt.

Tests (Node et Playwright) : `node tests/parcours.js ordres` (aussi `modes`, `capacites`, `terrain`, `ruses`, `ecrans`, `editeur`, `campagne`, `veterans`, `tutoriel`, `mobile`, `chasse`, `chasse2`, `vaste`, `pistage`, `sens`, `recit`, `port`, `humour`, `confort`, `impacts`, `armurerie`, `groupes`, `geologie`, `chassemob`), `node tests/robustesse.js`, `node tests/equilibrage.js elim 60`, `node tests/valeur.js 600`, `node tests/embuscade.js 80`, `node tests/ruse_bot.js 80`, `node tests/campagne_auto.js hunters normal 5`.
