/**
 * Public pricing catalogue for marketing pages and docs.
 *
 * Plan names, prices and limits come from `plans.generated.json`, written by
 * `npm run pricing:sync`. Do not edit that file by hand. Only presentation
 * text lives here.
 *
 * This is display data only. Customer entitlements are managed separately
 * by the service's billing system.
 */
import generated from './plans.generated.json';

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  price: number;
  unit: 'fixed' | 'block';
  mailboxes: number;
  minBlocks: number;
  maxBlocks: number | null;
  storageGb: number;
  customWebmailDomain: boolean;
  imageProxy: boolean;
  trackingDetection: boolean;
  highlights: string[];
}

export interface PricingConfig {
  currency: string;
  symbol: string;
  billing: 'year' | 'month';
  blockSize: number;
  plans: PricingPlan[];
}

// Keyed by D1 plan id. A plan is shown only while D1 returns it as active.
const taglines: Record<string, string> = {
  free: 'For trying JifoMail or a small team.',
  lite: 'For small teams and families.',
  starter: 'For small teams and families.',
  pro: 'For teams that need more storage.',
  promax: 'For heavy mailboxes at scale.',
};

const featureLabels = {
  customWebmailDomain: 'Use your own domain',
  imageProxy: 'Image proxy for remote images',
  trackingDetection: 'Tracking detection',
} as const;
type Feature = keyof typeof featureLabels;

const coreApps = 'All core apps: Mail, Drive, Calendar and Contacts';
const features = Object.keys(featureLabels) as Feature[];

function highlightsFor(index: number): string[] {
  const plan = generated[index];
  const enabled = features.filter((key) => plan.limits[key]);
  const labels = (keys: Feature[]) => keys.map((key) => featureLabels[key]);
  if (plan.pricing.blockPrice === 0) return [coreApps, ...labels(enabled), 'Free for as long as you use it'];

  const previous = generated[index - 1];
  const extendsPrevious = previous
    && previous.pricing.blockPrice > 0
    && features.every((key) => !previous.limits[key] || plan.limits[key]);
  if (!extendsPrevious) return [coreApps, ...labels(enabled)];

  const added: string[] = labels(enabled.filter((key) => !previous.limits[key]));
  const ratio = plan.limits.maxStorageSize / previous.limits.maxStorageSize;
  if (added.length === 0 && ratio > 1) added.push(`${Number(ratio.toFixed(1))}x the storage limit`);

  return [`Everything in ${previous.name}`, ...added];
}

const [first] = generated;
const currency = first.pricing.currency;

export const pricing: PricingConfig = {
  currency,
  symbol: new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
    .formatToParts(0)
    .find((part) => part.type === 'currency')!.value,
  billing: first.pricing.billingInterval === 'MONTH' ? 'month' : 'year',
  blockSize: first.pricing.blockSize,
  plans: generated.map((plan, index) => {
    const { blockPrice, blockSize, minBlocks, maxBlocks } = plan.pricing;
    const free = blockPrice === 0;

    return {
      id: plan.id,
      name: plan.name,
      tagline: taglines[plan.id] ?? 'A plan for your team.',
      price: blockPrice,
      unit: free ? 'fixed' : 'block',
      mailboxes: free ? (maxBlocks ?? minBlocks) * blockSize : blockSize,
      minBlocks,
      maxBlocks,
      storageGb: plan.limits.maxStorageSize / 1_000_000_000,
      customWebmailDomain: plan.limits.customWebmailDomain,
      imageProxy: plan.limits.imageProxy,
      trackingDetection: plan.limits.trackingDetection,
      highlights: highlightsFor(index),
    };
  }),
};

/** Plan limit flags listed as rows in the "Compare plans" table. */
export const comparedFeatures = [
  { key: 'customWebmailDomain', label: 'Use your own domain' },
  { key: 'imageProxy', label: 'Image proxy' },
  { key: 'trackingDetection', label: 'Tracking detection' },
] as const;

export const money = (amount: number) =>
  `${pricing.symbol}${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;

// The sync script guarantees exactly one free plan and at least one paid plan.
export const freePlan = pricing.plans.find((plan) => plan.price === 0)!;
export const paidPlans = pricing.plans.filter((plan) => plan.price > 0);
export const startingPlan = paidPlans[0];
export const maxStorageGb = Math.max(...pricing.plans.map((plan) => plan.storageGb));
/** Cheapest plan with both email privacy features, if any. */
export const privacyPlan = pricing.plans.find((plan) => plan.imageProxy && plan.trackingDetection);

/** Which plans include all of these features, for use in running text. */
export function planScope(...keys: (typeof comparedFeatures)[number]['key'][]): string {
  const having = pricing.plans.filter((plan) => keys.every((key) => plan[key]));
  if (having.length === pricing.plans.length) return 'all plans';
  if (having.length === 0) return 'no current plan';
  if (having.length === paidPlans.length && having.every((plan) => plan.price > 0)) return 'paid plans';
  const names = new Intl.ListFormat('en').format(having.map((plan) => plan.name));
  return `the ${names} ${having.length === 1 ? 'plan' : 'plans'}`;
}
