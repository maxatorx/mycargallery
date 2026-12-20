# Preparation OVHcloud Object Storage

Cette preparation ajoute uniquement une configuration minimale pour un futur bucket S3-compatible OVHcloud. Aucun upload, renommage ou changement d'images n'est effectue.

## 1. Renseigner les vraies valeurs

1. Copier `.env.example` vers `.env`
2. Remplacer uniquement les placeholders suivants dans `.env` :

```env
OVH_S3_ENDPOINT=https://s3.YOUR_REGION.io.cloud.ovh.net
OVH_S3_REGION=YOUR_REGION
OVH_S3_ACCESS_KEY_ID=YOUR_ACCESS_KEY
OVH_S3_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
OVH_S3_BUCKET=mycargalery-img
```

## 2. Installer la dependance minimale

```bash
npm install @aws-sdk/client-s3
```

## 3. Tester la connexion

```bash
node scripts/test-ovh-s3-connection.mjs
```

Le script :
- charge les variables depuis `.env` si le fichier existe
- verifie que les variables attendues sont presentes
- refuse de tourner si des placeholders sont encore en place
- utilise une verification non destructive du bucket `mycargalery-img`
- n'affiche jamais la secret key
