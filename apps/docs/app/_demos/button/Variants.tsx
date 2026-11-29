'use client';
/* Demo: Button variants. Rendered on /components/button and shown as its source. */
import { Button, Group } from '@prismata/react';

export default function Variants() {
  return (
    <Group gap="sm" align="center" wrap>
      <Button variant="primary">Publish</Button>
      <Button variant="secondary">Save draft</Button>
      <Button>Duplicate</Button>
      <Button variant="quiet">Preview</Button>
      <Button variant="danger">Delete</Button>
    </Group>
  );
}
