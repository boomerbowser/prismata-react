'use client';
/* Demo: Direction provider for a right-to-left region. */
import { Breadcrumbs, DirectionProvider, Stack, TextInput } from '@prismata/react';

export default function Rtl() {
  return (
    <DirectionProvider direction="rtl" locale="ar-EG">
      <Stack gap="md">
        <Breadcrumbs label="المسار" items={[{ id: 'a', label: 'الرئيسية', href: '#a' }, { id: 'b', label: 'التقارير', href: '#b' }, { id: 'c', label: 'الربع الثالث' }]} />
        <TextInput label="الاسم" />
      </Stack>
    </DirectionProvider>
  );
}
