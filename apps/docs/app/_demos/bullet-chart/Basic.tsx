'use client';
/* Demo: Bullet chart against a target. */
import { BulletChart, Stack } from '@prismata/react';

export default function Basic() {
  return (
    <Stack gap="md">
      <BulletChart label="Revenue" value={82} target={90} ranges={[{ to: 60, name: 'Poor' }, { to: 85, name: 'Fair' }, { to: 100, name: 'Good' }]} format={(v) => `€${v}k`} />
      <BulletChart label="Signups" value={95} target={80} ranges={[{ to: 50, name: 'Poor' }, { to: 75, name: 'Fair' }, { to: 100, name: 'Good' }]} />
    </Stack>
  );
}
