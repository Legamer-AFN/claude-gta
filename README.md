# COASTLINE — Open City

Prototype de jeu de conduite en monde ouvert, dans une ville côtière fictive inspirée de l'ambiance et de la géographie de Miami. Projet original, sans personnages, marques, musiques ou éléments protégés empruntés à une franchise existante.

## Lancer le jeu

- Node.js 20.19+ ou 22.12+
- `npm install`
- `npm run dev`

## Commandes

- **Z / W / Flèche haut** : accélérer
- **S / Flèche bas** : marche arrière / frein
- **Q / A / Flèche gauche** : tourner à gauche
- **D / Flèche droite** : tourner à droite
- **Espace** : frein à main
- **Maj** : accélération renforcée
- **Échap** : pause (bouton à l'écran pour le moment)

## État du prototype

Cette première étape comprend une scène 3D procédurale, une zone urbaine côtière, des bâtiments et palmiers originaux, un véhicule contrôlable, une caméra de poursuite, un cycle lumineux, une mini-carte et une interface de conduite. Rapier est initialisé pour la couche de simulation physique ; la conduite actuelle utilise un contrôleur arcade cinématique.

Ce prototype n'est pas encore une reproduction cartographique à l'échelle réelle de Miami, ni un monde ouvert complet. Les intérieurs, piétons, trafic, bateaux, missions, système de recherche, audio et streaming de monde restent à construire.

## Publication

Le workflow GitHub Actions construit le site et le publie sur GitHub Pages à chaque push sur `main`. Activer Pages avec **GitHub Actions** dans les paramètres du dépôt si ce n'est pas déjà fait.
