/**
 * Public pricing catalogue for marketing pages.
 *
 * This is display data only. Customer entitlements are managed separately
 * by the service's billing system.
 */
export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  price: number;
  unit: 'fixed' | 'block';
  mailboxes: number;
  storageGb: number;
  highlights: string[];
}

export interface PricingConfig {
  currency: string;
  symbol: string;
  billing: string;
  blockSize: number;
  plans: PricingPlan[];
}

export const pricing: PricingConfig = {
  currency: 'USD',
  symbol: '$',
  billing: 'year',
  blockSize: 10,
  plans: [
    {
      id: 'free',
      name: 'Free',
      tagline: 'For trying JifoMail or a small team.',
      price: 0,
      unit: 'fixed',
      mailboxes: 5,
      storageGb: 1,
      highlights: [
        'All core apps: Mail, Drive, Calendar and Contacts',
        'Free for as long as you use it',
      ],
    },
    {
      id: 'basic',
      name: 'Basic',
      tagline: 'For small teams and families.',
      price: 25,
      unit: 'block',
      mailboxes: 10,
      storageGb: 5,
      highlights: [
        'All core apps: Mail, Drive, Calendar and Contacts',
        'Room for larger mailboxes',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      tagline: 'For teams that care about privacy.',
      price: 35,
      unit: 'block',
      mailboxes: 10,
      storageGb: 10,
      highlights: [
        'Everything in Basic',
        'Image proxy for remote images',
        'Tracking detection',
      ],
    },
    {
      id: 'business',
      name: 'Business',
      tagline: 'For growing organisations.',
      price: 60,
      unit: 'block',
      mailboxes: 10,
      storageGb: 20,
      highlights: [
        'Everything in Pro',
        'Twice the storage per mailbox',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      tagline: 'For heavy mailboxes at scale.',
      price: 120,
      unit: 'block',
      mailboxes: 10,
      storageGb: 50,
      highlights: [
        'Everything in Business',
        'The largest storage per mailbox',
      ],
    },
  ],
};
