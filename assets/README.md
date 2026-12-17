# assets/

Ce dossier est volontairement presque vide : **tous les sprites de PixelGod
sont générés en code** (aucune image externe), dans
`game/moteur/sprites.js`.

Chaque espèce est dessinée à partir d'une petite grille de caractères
(`PG.GRILLES`) colorée avec la palette de l'espèce (`couleur`, `detail`).
Pour créer une nouvelle forme de sprite, ajoutez une grille dans
`PG.GRILLES` et utilisez son nom comme champ `template` dans
`data/species.js`.
