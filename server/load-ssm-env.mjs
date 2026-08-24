import { execFileSync } from 'node:child_process';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const PARAMETER_NAMES = [
  'DATABASE_URL',
  'DATABASE_SSL',
  'AUTHORIZENET_ENV',
  'AUTHORIZENET_API_LOGIN_ID',
  'AUTHORIZENET_TRANSACTION_KEY',
  'AUTHORIZENET_SIGNATURE_KEY',
  'AUTHORIZENET_PUBLIC_CLIENT_KEY',
  'TAXJAR_ENV',
  'TAXJAR_API_TOKEN',
  'TAX_ORIGIN_ZIP',
  'TAX_ORIGIN_STATE',
  'TAX_ORIGIN_CITY',
  'TAX_ORIGIN_STREET',
  'BREVO_API_KEY',
  'BREVO_SENDER_EMAIL',
  'SUPPORT_RECIPIENT_EMAIL',
  'STOREFRONT_ORIGINS'
];

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

function readParameter(prefix, name) {
  const output = execFileSync(
    'aws',
    [
      'ssm',
      'get-parameter',
      '--name',
      `${prefix}/${name}`,
      '--with-decryption',
      '--query',
      'Parameter.Value',
      '--output',
      'text'
    ],
    {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    }
  );
  return output.trim();
}

async function main() {
  const prefix = String(process.env.KAYVORA_SSM_PREFIX || '/kayvora/commerce').replace(/\/$/, '');
  const target = process.env.KAYVORA_RUNTIME_ENV_FILE || '/run/kayvora/commerce.env';
  const values = PARAMETER_NAMES.map((name) => [name, readParameter(prefix, name)]);
  const contents = values.map(([name, value]) => `${name}=${shellQuote(value)}`).join('\n');

  await mkdir(dirname(target), { recursive: true, mode: 0o700 });
  await writeFile(target, `${contents}\n`, { encoding: 'utf8', mode: 0o600 });
  await chmod(target, 0o600);
  console.log(`Loaded ${values.length} commerce settings from AWS Systems Manager.`);
}

main().catch((error) => {
  console.error('Unable to load commerce settings from AWS Systems Manager.');
  if (process.env.NODE_ENV !== 'production') console.error(error);
  process.exitCode = 1;
});
