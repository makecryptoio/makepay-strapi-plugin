import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();

const requiredFiles = [
  'README.md',
  'package.json',
  'server/src/index.ts',
  'server/src/config/index.ts',
  'server/src/controllers/index.ts',
  'server/src/controllers/makepay.ts',
  'server/src/routes/index.ts',
  'server/src/services/index.ts',
  'server/src/services/makepay.ts',
  'server/src/utils/makepay.ts',
  'test/makepay.test.ts',
  'docs/SETUP.md',
  'docs/ROADMAP.md',
  'docs/REPOSITORY_PROTECTION.md',
  'SECURITY.md',
  'CONTRIBUTING.md',
  'LICENSE',
  '.github/workflows/validate.yml',
  '.github/dependabot.yml',
];

const forbidden = [
  new RegExp('Jo' + 'zef', 'i'),
  new RegExp('orange' + 'btc', 'i'),
  new RegExp('vcp' + '_[A-Za-z0-9]+'),
  new RegExp('sbp' + '_[A-Za-z0-9]+'),
  new RegExp('Payments' + '2025'),
];

function fail(message) {
  console.error(`validate: ${message}`);
  process.exitCode = 1;
}

function walk(dir) {
  const entries = [];
  for (const name of readdirSync(dir)) {
    if (['.git', 'node_modules', 'dist'].includes(name)) {
      continue;
    }

    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      entries.push(...walk(path));
    } else {
      entries.push(path);
    }
  }
  return entries;
}

for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) {
    fail(`missing ${file}`);
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (pkg.name !== 'strapi-plugin-makepay') {
  fail('unexpected package name');
}
if (pkg.strapi?.name !== 'makepay') {
  fail('missing Strapi plugin metadata');
}
if (!pkg.peerDependencies?.['@strapi/strapi']?.includes('^5.0.0')) {
  fail('Strapi 5 peer dependency is required');
}

const routes = readFileSync(join(root, 'server/src/routes/index.ts'), 'utf8');
for (const expected of ['type: \'content-api\'', 'plugin::makepay.makepay.createPaymentLink', '/webhooks']) {
  if (!routes.includes(expected)) {
    fail(`routes missing ${expected}`);
  }
}

const service = readFileSync(join(root, 'server/src/services/makepay.ts'), 'utf8');
for (const expected of ['X-MakeCrypto-Key-Id', 'X-MakeCrypto-Key-Secret', '/api/partner/v1/makepay/payment-links']) {
  if (!service.includes(expected)) {
    fail(`service missing ${expected}`);
  }
}

const utils = readFileSync(join(root, 'server/src/utils/makepay.ts'), 'utf8');
for (const expected of ['createHmac', 'timingSafeEqual', 'timestamp.rawBody']) {
  if (!utils.includes(expected)) {
    fail(`utils missing ${expected}`);
  }
}

for (const path of walk(root)) {
  const rel = relative(root, path);
  if (/\.(png|jpg|jpeg|gif|webp|zip|tar|gz)$/i.test(rel)) {
    continue;
  }

  const content = readFileSync(path, 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(content)) {
      fail(`${rel} contains forbidden pattern ${pattern}`);
    }
  }
}

if (process.exitCode) {
  process.exit();
}

console.log('validate: Strapi plugin metadata and safety checks passed');
