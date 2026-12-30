/**
 * Sync the public pricing catalogue from the D1 `plans` table (through the API worker).
 *
 *   npm run pricing:sync    rewrite src/data/plans.generated.json
 *   npm run pricing:check   exit 1 if that file differs from D1
 *
 * Needs WORKER_URL and API_KEY (see .env.example). Nothing is written when validation fails.
 */
import { readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUTPUT = fileURLToPath(new URL('../src/data/plans.generated.json', import.meta.url));
const LIMIT_FLAGS = ['customWebmailDomain', 'imageProxy', 'trackingDetection'];
const LIMIT_KEYS = [...LIMIT_FLAGS, 'maxStorageSize'];
const INTERVALS = ['YEAR', 'MONTH'];
const MAX_ROWS = 200;

const QUERY = {
  action: 'select',
  table: 'plans',
  select: ['id', 'name', 'isDefault', 'limits', 'pricing'],
  where: { col: 'status', op: '=', val: 'active' },
  orderBy: [
    { col: { json: 'pricing', path: '$.blockPrice', cast: 'REAL' }, dir: 'ASC', nulls: 'LAST' },
    { col: 'id', dir: 'ASC' },
  ],
  limit: MAX_ROWS,
  sessionMode: 'first-primary',
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

async function fetchRows() {
  const { WORKER_URL, API_KEY } = process.env;
  assert(WORKER_URL && API_KEY, 'WORKER_URL and API_KEY must be set.');
  const url = new URL(WORKER_URL);
  assert(
    url.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(url.hostname),
    'WORKER_URL must use https.',
  );

  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(QUERY),
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  const body = await response.json().catch(() => null);
  assert(
    response.ok && body?.success === true && Array.isArray(body.data),
    `Worker request failed (HTTP ${response.status}): ${body?.error ?? 'invalid response'}`,
  );

  return body.data;
}

function parseJson(value, label) {
  try {
    const parsed = JSON.parse(value);
    assert(isObject(parsed), 'not an object');
    return parsed;
  } catch {
    throw new Error(`${label} is not a JSON object.`);
  }
}

// Keys are listed explicitly so the output is stable between runs.
function toPlan(row) {
  const at = `Plan "${row.id}"`;
  assert(isText(row.id) && isText(row.name), `${at}: id and name are required.`);
  const limits = parseJson(row.limits, `${at}: limits`);
  const pricing = parseJson(row.pricing, `${at}: pricing`);

  const unknown = Object.keys(limits).filter((key) => !LIMIT_KEYS.includes(key));
  assert(unknown.length === 0, `${at}: unsupported limits (${unknown.join(', ')}). Add them to the site first.`);
  for (const flag of LIMIT_FLAGS) assert(typeof limits[flag] === 'boolean', `${at}: ${flag} must be true or false.`);
  assert(isPositiveInteger(limits.maxStorageSize), `${at}: maxStorageSize must be a positive integer.`);

  const { billingInterval, blockPrice, blockSize, currency, minBlocks, maxBlocks } = pricing;
  assert(INTERVALS.includes(billingInterval), `${at}: unsupported billingInterval "${billingInterval}".`);
  assert(typeof blockPrice === 'number' && Number.isFinite(blockPrice) && blockPrice >= 0, `${at}: invalid blockPrice.`);
  assert(isPositiveInteger(blockSize), `${at}: invalid blockSize.`);
  assert(/^[A-Z]{3}$/.test(currency ?? ''), `${at}: invalid currency.`);
  assert(isPositiveInteger(minBlocks), `${at}: invalid minBlocks.`);
  assert(maxBlocks === null || (isPositiveInteger(maxBlocks) && maxBlocks >= minBlocks), `${at}: invalid maxBlocks.`);

  return {
    id: row.id,
    name: row.name,
    isDefault: row.isDefault === 1,
    limits: Object.fromEntries(LIMIT_KEYS.map((key) => [key, limits[key]])),
    pricing: { billingInterval, blockPrice, blockSize, currency, minBlocks, maxBlocks },
  };
}

function validateCatalogue(plans) {
  const defaults = plans.filter((plan) => plan.isDefault);
  assert(defaults.length === 1, `Expected exactly one default plan, got ${defaults.length}.`);
  assert(defaults[0].pricing.blockPrice === 0, 'The default plan must be free.');
  assert(defaults[0].pricing.maxBlocks !== null, 'The default plan needs maxBlocks.');
  assert(plans.filter((plan) => plan.pricing.blockPrice === 0).length === 1, 'Only the default plan may be free.');
  assert(plans.length > 1, 'Expected at least one paid plan.');
  // The site shows one currency, billing interval and block size for every plan.
  for (const key of ['currency', 'billingInterval', 'blockSize']) {
    assert(new Set(plans.map((plan) => plan.pricing[key])).size === 1, `All plans must share the same ${key}.`);
  }
  assert(
    plans.every((plan, i) => i === 0 || plans[i - 1].pricing.blockPrice <= plan.pricing.blockPrice),
    'Plans are not sorted by blockPrice.',
  );
}

async function main() {
  const rows = await fetchRows();
  assert(rows.length < MAX_ROWS, 'Too many rows; the result may be truncated.');
  const plans = rows.map(toPlan);
  validateCatalogue(plans);

  const next = `${JSON.stringify(plans, null, 2)}\n`;
  const current = await readFile(OUTPUT, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  const summary = plans.map((plan) => `${plan.name} ${plan.pricing.blockPrice}`).join(', ');

  if (next === current) return console.log(`Pricing is up to date: ${summary}`);
  if (process.argv.includes('--check')) {
    console.error(`Pricing differs from D1: ${summary}`);
    process.exitCode = 1;
    return;
  }
  await writeFile(`${OUTPUT}.tmp`, next);
  await rename(`${OUTPUT}.tmp`, OUTPUT);
  console.log(`Pricing updated: ${summary}`);
}

main().catch((error) => {
  console.error(`Pricing sync failed: ${error.message}`);
  process.exitCode = 1;
});
