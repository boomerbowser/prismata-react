'use client';
/* Demo: PricingBlock with a recommended plan. */
import { PricingBlock, type PricingPlan } from '@prismata/react/blocks';

const gbp = (amount: number) => ({ amount, currency: 'GBP' });

const plans: PricingPlan[] = [
  { id: 'solo', name: 'Solo', price: gbp(0), period: 'per month', description: 'For one person trying things out.',
    features: [{ label: '3 projects' }, { label: 'Version history for 7 days' }, { label: 'Shared workspaces', included: false }] },
  { id: 'team', name: 'Team', price: gbp(12), period: 'per seat per month', description: 'For teams shipping together.', recommended: true,
    features: [{ label: 'Unlimited projects' }, { label: 'Version history for 90 days' }, { label: 'Shared workspaces' }] },
  { id: 'org', name: 'Organisation', price: gbp(30), period: 'per seat per month', description: 'For many teams, with controls.',
    features: [{ label: 'Unlimited projects' }, { label: 'Unlimited version history' }, { label: 'Single sign-on' }] },
];

export default function Pricing() {
  /* The plans are h2s here: the block sits directly under the page heading. */
  return <PricingBlock plans={plans} onChoose={() => {}} headingLevel={2} />;
}
