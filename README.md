# Bataille de dinosaures

Version V0.17. Jeu de stratégie tactique en 3D pixel art : chasseurs contre dinosaures.

Pour jouer, ouvrir `index.html` dans un navigateur récent. Aucune installation.

| Fichier | Contenu |
|---|---|
| `js/01-rendu.js` | rendu basse résolution, palette, caméra |
| `js/02-terrain.js` | cartes, chemins, ponts, grottes, feu, météo |
| `js/03-modeles.js`, `04-unites.js` | modèles, fiches des unités, coûts, capacités |
| `js/05-sons.js`, `06-effets.js` | sons synthétisés, musique, particules |
| `js/07-simulation.js` | déplacements, tirs, moral, embuscade |
| `js/08-ia.js`, `09-modes.js` | général adverse, renforts, modes, événements |
| `js/09b-ruses.js` | ruses d'embuscade, champs de vision |
| `js/10-campagne.js` | sauvegarde, succès, campagne, défi du jour |
| `js/10b-veterans.js` | traits, séquelles, liens, ennemis jurés |
| `js/11` à `14` | interface, commandes, éditeur, boucle |

Tests (Node et Playwright) : `node tests/parcours.js ordres` (aussi `modes`, `capacites`, `terrain`, `ruses`, `ecrans`, `editeur`, `campagne`, `veterans`, `tutoriel`, `mobile`), `node tests/robustesse.js`, `node tests/equilibrage.js elim 60`, `node tests/valeur.js 600`, `node tests/embuscade.js 80`, `node tests/ruse_bot.js 80`, `node tests/campagne_auto.js hunters normal 5`.
