import {
  loadLocalEnv,
  getOvhS3Config,
  validateOvhS3Config,
  createOvhS3Client,
} from './ovh-s3.config.mjs';

async function main() {
  loadLocalEnv();

  const config = getOvhS3Config();
  const validation = validateOvhS3Config(config);

  if (validation.missing.length > 0) {
    console.error(
      `Configuration incomplete. Variables manquantes: ${validation.missing.join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  if (validation.placeholders.length > 0) {
    console.error(
      `Configuration invalide. Remplace les placeholders dans .env pour: ${validation.placeholders.join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  try {
    const { HeadBucketCommand } = await import('@aws-sdk/client-s3').catch(() => {
      throw new Error(
        "La dependance '@aws-sdk/client-s3' est absente. Installe-la avec: npm install @aws-sdk/client-s3"
      );
    });
    const client = await createOvhS3Client(config);

    await client.send(
      new HeadBucketCommand({
        Bucket: config.bucket,
      })
    );

    console.log(
      `Connexion OVHcloud Object Storage OK. Acces confirme au bucket '${config.bucket}'.`
    );
  } catch (error) {
    const statusCode = error?.$metadata?.httpStatusCode;
    const errorName = error?.name ?? 'UnknownError';
    const safeMessage = error?.message ?? 'Echec de la verification OVHcloud Object Storage.';

    console.error('Echec du test de connexion OVHcloud Object Storage.');
    console.error(`Type: ${errorName}`);

    if (statusCode) {
      console.error(`HTTP: ${statusCode}`);
    }

    console.error(`Details: ${safeMessage}`);
    process.exitCode = 1;
  }
}

main();
