import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const REQUIRED_ENV_VARS = [
  'OVH_S3_ENDPOINT',
  'OVH_S3_REGION',
  'OVH_S3_ACCESS_KEY_ID',
  'OVH_S3_SECRET_ACCESS_KEY',
  'OVH_S3_BUCKET',
];

const PLACEHOLDER_VALUES = new Map([
  ['OVH_S3_ENDPOINT', 'https://s3.YOUR_REGION.io.cloud.ovh.net'],
  ['OVH_S3_REGION', 'YOUR_REGION'],
  ['OVH_S3_ACCESS_KEY_ID', 'YOUR_ACCESS_KEY'],
  ['OVH_S3_SECRET_ACCESS_KEY', 'YOUR_SECRET_KEY'],
]);

function parseDotEnv(content) {
  const entries = [];

  for (const rawLine of content.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    entries.push([key, value]);
  }

  return entries;
}

export function loadLocalEnv(envPath = resolve(process.cwd(), '.env')) {
  if (!existsSync(envPath)) {
    return;
  }

  const fileContent = readFileSync(envPath, 'utf8');

  for (const [key, value] of parseDotEnv(fileContent)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function getOvhS3Config() {
  return {
    endpoint: process.env.OVH_S3_ENDPOINT?.trim() ?? '',
    region: process.env.OVH_S3_REGION?.trim() ?? '',
    accessKeyId: process.env.OVH_S3_ACCESS_KEY_ID?.trim() ?? '',
    secretAccessKey: process.env.OVH_S3_SECRET_ACCESS_KEY?.trim() ?? '',
    bucket: process.env.OVH_S3_BUCKET?.trim() ?? '',
  };
}

export function validateOvhS3Config(config = getOvhS3Config()) {
  const missing = [];
  const placeholders = [];

  for (const envVar of REQUIRED_ENV_VARS) {
    const configKey = envVar
      .replace('OVH_S3_', '')
      .toLowerCase()
      .replace(/_([a-z])/gu, (_, letter) => letter.toUpperCase());
    const value = config[configKey] ?? '';

    if (!value) {
      missing.push(envVar);
      continue;
    }

    if (value === PLACEHOLDER_VALUES.get(envVar)) {
      placeholders.push(envVar);
    }
  }

  return {
    missing,
    placeholders,
    isValid: missing.length === 0 && placeholders.length === 0,
  };
}

export async function createOvhS3Client(config = getOvhS3Config()) {
  const { S3Client } = await import('@aws-sdk/client-s3').catch(() => {
    throw new Error(
      "La dependance '@aws-sdk/client-s3' est absente. Installe-la avec: npm install @aws-sdk/client-s3"
    );
  });

  return new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
}
