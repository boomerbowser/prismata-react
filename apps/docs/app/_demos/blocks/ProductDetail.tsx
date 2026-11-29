'use client';
/* Demo: ProductDetailBlock. */
import { Image } from '@prismata/react';
import { ProductDetailBlock } from '@prismata/react/blocks';

const views = [['lighthouse', 'The print, full view'], ['rocky-shore', 'The coast nearby'], ['bay', 'The print on a wall']];

export default function ProductDetail() {
  return (
    <ProductDetailBlock
      name="Lighthouse print"
      nameText="Lighthouse print"
      description="A giclée print on matte cotton paper, signed and numbered."
      media={views.map(([f, alt]) => ({ id: f, alt, thumbnail: <Image src={`/demo/${f}.jpg`} alt="" ratio={1} />, full: <Image src={`/demo/${f}.jpg`} alt={alt} ratio={4 / 3} /> }))}
      variantLabel="Size"
      defaultValue="a3"
      variants={[
        { value: 'a4', label: 'A4', price: { amount: 35, currency: 'EUR' }, availability: 'in-stock' },
        { value: 'a3', label: 'A3', price: { amount: 45, currency: 'EUR' }, availability: 'low' },
        { value: 'a2', label: 'A2', price: { amount: 65, currency: 'EUR' }, availability: 'out-of-stock' },
      ]}
      onAddToCart={() => {}}
    />
  );
}
