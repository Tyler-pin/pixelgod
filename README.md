# PixelGod 🌍⚡

**Simulateur de dieu en bac à sable, inspiré du genre « god simulator pixel ».**
Façonnez un monde en pixels, y placez des peuples, déclenchez des désastres,
suivez la naissance et la chute de royaumes — directement dans votre navigateur.

> Projet 100 % front-end (HTML5 + CSS + JavaScript, Canvas 2D).
> Aucun serveur, aucune dépendance, aucune image externe : les sprites sont
> générés en code. Sprites et noms 100 % originaux.

## 🚀 Lancement

**Aucune installation :** double-cliquez sur `index.html`, c'est tout.
Le jeu fonctionne avec le protocole `file://` (les données sont embarquées
dans des fichiers `.js` du dossier `data/`).

Si vous préférez un petit serveur local :

```bash
# au choix
python3 -m http.server 8000
npx serve .
```

puis ouvrez <http://localhost:8000>.

## 🎮 Mode d'emploi

### Vue Plan et vue Globe 3D 🌍

Le bouton **🌍 Globe** (ou la touche `G`) bascule entre deux vues du même monde :

- **Plan** : vue à plat précise, idéale pour peindre et éditer.
- **Globe** : la planète en 3D — glissez pour la faire tourner, molette pour
  zoomer, flèches ← → ↑ ↓ pour la rotation au clavier. Les créatures et
  villages sont projetés sur le globe (face visible), et tous les outils
  fonctionnent : le clic est raycast jusqu'à la surface de la planète.

| Action | Contrôle |
|---|---|
| Peindre / utiliser l'outil actif | Clic gauche (maintenu pour balayer) |
| Déplacer la vue (Plan) / tourner le globe | Clic milieu, clic droit ou Maj + glisser |
| Zoomer | Molette |
| Inspecter une tuile, créature, village ou royaume | Bouton 🔍 **Inspecteur**, puis clic (touche `I`) |
| Pause / reprise | Bouton ⏸ ou touche `Espace` |
| Vitesse du temps | Onglet ⏳ Temps : ×1, ×2, ×5, ×50, ou touches `+` / `−` |
| Vue Globe 3D | Bouton 🌍 ou touche `G` |
| Rotation du globe au clavier | Flèches (en mode Globe) |
| Aide intégrée | Bouton ❓ |
| Minimap (mode Plan) | Clic sur la minimap pour s'y déplacer |

Le monde de départ mesure **1024×1024 tuiles** (au choix 512² à 2048² et
taille personnalisée) ; les créatures restent visibles à tous les niveaux de
zoom, et le relief est ombré (éclairage nord-ouest) pour lire les montagnes,
collines et profondeurs océaniques.

### Onglets de la barre d'outils

- **🌍 Monde** : pinceau de terrain (19 biomes, pinceau de 1 à 100 tuiles),
  élever/abaisser le terrain, graines d'arbres, lacs, rivières, volcans.
- **🏰 Royaumes** : poser un village de n'importe quelle espèce civilisée,
  éditer un royaume (nom, bannière, couleur, culture, religion, langue),
  fusionner ou diviser des royaumes.
- **🐾 Créatures** : faire apparaître n'importe quelle espèce, au clic ou en
  balayant, en quantité ×1, ×10 ou ×100.
- **🌩️ Désastres** : foudre, météorite, tremblement de terre, éruption,
  tsunami, tempête de feu, pluie acide, peste, canicule, ère glaciaire.
- **💥 Destruction** : bombe, bombe au plasma (brûle sans détruire les tuiles),
  bombe d'annihilation (efface sol et eau), TNT (explose au feu), TNT marine.
- **⏳ Temps** : pause, vitesses, avancer/reculer l'année du calendrier,
  historique des ères.

### Les systèmes du jeu

- **19 terrains** avec fertilité, température, humidité et danger. Les biomes
  **se propagent** : le désert avance, la forêt pousse, la glace gagne sur
  l'eau froide, le toxique ronge la plaine, la lave brûle la forêt.
- **37 espèces** (14 civilisées, 23 sauvages/monstres) définies dans
  `data/species.js` : stats, régime, habitats, immunités, espérance de vie.
- **Personnages individuels** : nom généré par espèce, âge, sexe, niveau,
  équipement visible (épée, arc, lance, hache, bâton…), traits de caractère
  (cupide, courageux, lâche…). Fiche entièrement éditable : PV, attaque,
  défense, vitesse, fertilité, héros (aura dorée), figer, téléporter,
  cloner, supprimer.
- **Royaumes** : villages qui grandissent (cabane → maison → ville → cité
  avec murs), économie (nourriture, bois, pierre, or), récoltes selon la
  fertilité, fabrication d'armes, frontières colorées, guerres, paix,
  alliances, révoltes, rois cupides, langues/religions/cultures générées
  et éditables.
- **Relations entre espèces** : matrice complète −100 → +100 éditable en
  direct (bouton ❤️ **Relations**), presets fournis (Humains↔Elfes amicaux,
  Orques↔Elfes ennemis héréditaires, Gobelins haineux de tous…) et presets
  personnels sauvegardés dans le navigateur.
- **Événements automatiques** (activables un par un, fréquence réglable,
  dans ⚙️ Paramètres) : épidémies, famines, révoltes, assassinats de rois,
  naissances de héros, invasions de monstres, météorites, ères glaciaires,
  réveil d'un dragon, apparition d'un prophète.
- **Événements divins** (bouton 🌟) : faire naître un peuple (espèce, nom de
  royaume, bannière, population, stats, armes), faire disparaître un peuple
  (extinction, peste, famine, zombies, guerre sainte, déluge, stérilité),
  déclarer guerre/paix, élire un héros, bénir/maudire, désastres sur zone
  dessinée à la souris.
- **Statistiques en direct** (bouton 📊) : population par espèce et par
  royaume, graphique dans le temps, compteurs (naissances, morts, guerres,
  catastrophes), historique des ères.

## 💾 Sauvegardes

- Bouton 💾 : sauvegarde du monde dans le navigateur (localStorage).
- ⚙️ Paramètres → **Charger** : reprend la sauvegarde.
- ⚙️ Paramètres → **Exporter / Importer** : monde en fichier JSON,
  partageable.
- ⚙️ Paramètres → **Agrandir le monde** : extension des bords avec terrain
  généré à la même graine, en cours de partie.

## 🧩 Comment ajouter une espèce (tutoriel)

Ouvrez `data/species.js` et copiez un bloc existant dans la liste, par
exemple pour créer les « Crystallins » :

```js
{ id:'crystallin', nom:'Crystallin', template:'golem', couleur:'#a0e8e0',
  detail:'#e0ffff', type:'civilise',
  pv:130, atk:14, def:16, vit:1.3, portee:1, vie:200, fert:0.2,
  regime:'herbivore',
  habitats:['montagne','neige','enchante'],
  immunites:['froid','poison'], armes:true, taille:1.1 },
```

- `id` doit être **unique** (utilisé par les relations et les sauvegardes).
- `template` choisit la forme du sprite : `humanoide`, `quadrupede`,
  `oiseau`, `poisson`, `blob`, `golem`, `dragon`, `serpent`, `insecte`,
  `fantome`, `crabe`.
- Ajoutez ensuite ses relations dans `data/relations.js`
  (`'crystallin|humain': 60` par exemple) — ou réglez-les en jeu via
  l'éditeur ❤️ Relations.

Rechargez la page : l'espèce apparaît dans tous les menus.

## 📁 Architecture du projet

```
pixelgod/
├── index.html            Page unique, chargement des scripts dans l'ordre
├── style.css             Interface (thème sombre)
├── game/moteur/          Moteur de rendu et de jeu
│   ├── sprites.js        Sprites pixel générés en code (aucune image)
│   ├── camera.js         Caméra (zoom, panoramique, conversions)
│   ├── rendu.js          Rendu Canvas 2D (tiles sales + entités)
│   ├── globe.js          Mode Globe 3D (projection orthographique)
│   ├── boucle.js         Boucle de jeu (pas fixes, vitesse ×1..×50)
│   └── entrees.js        Souris, molette, clavier
├── src/simulation/       Simulation du monde
│   ├── alea.js           RNG reproductible + bruit procédural (fBm)
│   ├── tiles.js          Définition des 19 terrains et de leurs propriétés
│   ├── generation.js     Génération procédurale du monde
│   ├── monde.js          Grille, propagation des biomes, feu, horloge
│   ├── noms.js           Génération de noms (créatures, royaumes, langues)
│   ├── creature.js       Individus : IA, combat, faim, reproduction
│   ├── royaume.js        Villages, royaumes, économie, diplomatie
│   ├── desastres.js      Désastres et destructions
│   ├── evenements.js     Événements automatiques et divins
│   └── sauvegarde.js     Sérialisation JSON (RLE), localStorage, fichiers
├── src/ui/               Interface
│   ├── barre_outils.js   Onglets et pouvoirs divins
│   ├── inspecteur.js     Fiches éditables (créature, village, royaume, tuile)
│   ├── parametres.js     Paramètres, création de monde, sauvegardes
│   ├── stats.js          Statistiques et graphiques
│   ├── minimap.js        Minimap
│   ├── relations_ui.js   Éditeur de la matrice de relations
│   └── evenements_divins.js  Panneau des événements divins
├── data/                 Fichiers de données ÉDITABLES
│   ├── species.js        Espèces
│   ├── relations.js      Matrice de relations entre espèces
│   ├── events.js         Événements automatiques
│   └── settings.js       Paramètres par défaut
└── assets/               (les sprites étant générés en code, ce dossier
                           ne contient que cette note)
```

## ⚠️ Notes techniques

- Les données sont dans des fichiers `.js` (contenu JSON affecté à
  `window.PG_DATA`) plutôt qu'en `.json` : le navigateur ne laisse pas une
  page `file://` faire `fetch()` sur un fichier local. Le contenu reste
  aussi simple à éditer qu'un JSON.
- Monde testé jusqu'à 2048×2048 tuiles (13 s de génération) ; la population
  est plafonnée (réglable, 1 500 par défaut) pour rester fluide.
- Sauvegardes compressées en RLE : un monde 512×512 pèse quelques
  centaines de kilo-octets.

## 📄 Licence

MIT — voir [LICENSE](LICENSE).
