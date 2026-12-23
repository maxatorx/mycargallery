# MyCarGallery

Galerie photographique automobile de **Maxime Delmas**. Explorez la collection par marque, pays ou décennie, ouvrez une série en plein écran et comparez jusqu’à trois véhicules.

[![Ferrari F40 dans la collection MyCarGallery](public/assets/cover-9.webp)](https://maxime-delmas.fr/mycargallery/?car=9)

[Voir la galerie](https://maxime-delmas.fr/mycargallery/) · [Explorer les marques](https://maxime-delmas.fr/mycargallery/brands) · [Découvrir la Ferrari F40](https://maxime-delmas.fr/mycargallery/?car=9)

## Parcourir la collection

- **Langue et unités** — Le drapeau bascule entre français et anglais. Le bouton EU/US permet de choisir les unités et la devise indépendamment de la langue. Les préférences sont enregistrées dans le navigateur. Les prix en dollars utilisent le taux fixe du 22 décembre 2026, soit 1 € pour 1,069 USD.
- **Photographies** — Utilisez les flèches du clavier ou balayez l’écran pour changer de cliché. Les réglages de prise de vue s’affichent lorsque les métadonnées EXIF sont disponibles.
- **Exploration** — Retrouvez un modèle par son nom, sa motorisation ou ses performances. Le tri par production affiche les exemplaires uniques en premier.
- **Comparateur** — Sélectionnez deux ou trois véhicules pour afficher les écarts, le graphique radar et une simulation simplifiée du 0 à 100 km/h.
- **Garage** — Conservez vos favoris, composez des albums et notez les dates, les lieux et les anecdotes de vos rencontres automobiles.
- **Quiz et jeux** — Retrouvez le quiz quotidien, le sprint de 60 secondes, la photo mystère, les duels et le défi du garage de rêve avec un budget de 500 000 €.

## Lancer le projet en local

Utilisez **Node.js 22 (à partir de 22.12) ou 24 LTS** avec npm. Le catalogue et les aperçus sont inclus dans le dépôt. La consultation des photos originales nécessite une connexion Internet, sans identifiants OVH.

```bash
git clone https://github.com/maxatorx/mycargallery.git
cd mycargallery
npm ci
npm run dev
```

Ouvrez [la galerie locale](http://localhost:5173/mycargallery/). Si le port est déjà utilisé, suivez l’adresse indiquée par Vite.

## Commandes

| Commande | Fonction |
| --- | --- |
| `npm run dev` | Démarre le serveur de développement. |
| `npm run lint` | Vérifie le code avec ESLint. |
| `npm run build` | Régénère le sitemap et compile le site dans `dist/`. |
| `npm run preview` | Sert la dernière compilation pour la tester localement. |
| `npm run previews` | Met à jour les aperçus et les métadonnées du catalogue. |
| `npm run previews -- --all` | Parcourt tous les clichés pour extraire les miniatures et les données EXIF disponibles. |
| `npm run previews -- --covers` | Télécharge les originaux des couvertures manquantes pour générer des images WebP de 720 px de large au maximum. |

Les deux dernières commandes peuvent entraîner de nombreux téléchargements. Le script réutilise les aperçus déjà générés.

## Maintenir le catalogue

Le site utilise React, React Router et Vite. Fuse.js assure la recherche, D3 et TopoJSON la cartographie, Sharp et Exifr le traitement des photos.

| Fichier ou dossier | Contenu |
| --- | --- |
| [src/data/cars.js](src/data/cars.js) | Fiches techniques et identifiants des véhicules |
| [src/data/ovhImages.generated.js](src/data/ovhImages.generated.js) | Adresses des photographies hébergées sur OVHcloud |
| [src/data/brandsMeta.js](src/data/brandsMeta.js) | Pays, dates de fondation et informations sur les marques |
| [src/pages](src/pages) | Galerie et pages des constructeurs |
| [src/components](src/components) | Visionneuse, fiches, comparateur, jeux et garage |
| [public/previews](public/previews) | Aperçus WebP et index des métadonnées |
| [public/previews/validated](public/previews/validated) | Copies WebP des photographies validées en attente de transfert sur OVHcloud |

Conservez les identifiants des véhicules lors des mises à jour. Les liens partagés, les favoris et le carnet les utilisent pour retrouver les fiches.

Pour accéder au stockage avec les scripts S3, copiez [.env.example](.env.example) dans `.env` et suivez le [guide OVHcloud](docs/ovh-s3.md). Gardez les clés privées hors du dépôt.

La galerie charge les nouvelles photos depuis les WebP inclus dans le dépôt. Sur la machine qui conserve les originaux et leurs empreintes dans `photo-staging/`, la commande `node scripts/import-photos.mjs` régénère les copies manquantes et le catalogue validé. L’option `--upload` transfère les images vers OVHcloud et vérifie leur lecture publique avant de remplacer les chemins locaux par les URL distantes.

## Déploiement et données personnelles

Publiez le contenu de `dist/` sous **`/mycargallery/`**. Configurez l’hébergeur pour renvoyer les routes de l’application vers `/mycargallery/index.html` lorsque le fichier demandé n’existe pas. Utilisez HTTPS pour l’installation de la PWA. Le mode hors ligne couvre l’interface et les ressources locales mises en cache. Les originaux distants restent dépendants du réseau.

La connexion et l’inscription sont des démonstrations. Utilisez des données fictives. Les favoris, les notes et les scores sont enregistrés dans le navigateur. Depuis le garage, vous pouvez exporter une sauvegarde JSON, la restaurer ou relier un fichier partagé dans les navigateurs compatibles. Gardez cette sauvegarde privée si elle contient des lieux ou des coordonnées.

## Crédits

[Maxime Delmas](https://maxime-delmas.fr/) · [Sources et crédits des logos](public/assets/favicons/credits.txt)
