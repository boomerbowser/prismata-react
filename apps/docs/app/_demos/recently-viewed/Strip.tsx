'use client';
/* Demo: Recently viewed strip. */
import { Image, ProductCard, RecentlyViewed } from '@prismata/react';

const prints = [['bay', 'Bay print'], ['headland', 'Headland print'], ['moored-boat', 'Boat print']];

export default function Strip() {
  return (
    <RecentlyViewed label="Recently viewed" heading="Recently viewed" count={prints.length}>
      {prints.map(([f, name]) => (
        <ProductCard key={f} headingLevel={3} name={name} href={`#${f}`} price={{ amount: 45, currency: 'EUR' }} media={<Image src={`/demo/${f}.jpg`} alt="" ratio={4 / 3} />} />
      ))}
    </RecentlyViewed>
  );
}
