'use client';
/* Demo: Product cards in a print shop. */
import { Button, Image, ProductCard, SimpleGrid, Stack, Title } from '@prismata/react';

export default function Prints() {
  return (
    <Stack gap="md">
      <Title level={2}>Coastal prints</Title>
      <SimpleGrid minCellWidth="220px" gap="md">
        <ProductCard name="Lighthouse print" href="#lighthouse" price={{ amount: 45, currency: 'EUR' }} was={{ amount: 60, currency: 'EUR' }}
          media={<Image src="/demo/lighthouse.jpg" alt="" ratio={4 / 3} />} action={<Button>Add to cart</Button>} />
        <ProductCard name="Pier print" href="#pier" price={{ amount: 45, currency: 'EUR' }} availability="low"
          media={<Image src="/demo/pier.jpg" alt="" ratio={4 / 3} />} action={<Button>Add to cart</Button>} />
      </SimpleGrid>
    </Stack>
  );
}
