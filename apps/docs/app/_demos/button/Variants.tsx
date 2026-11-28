/* Demo: Button variants. Rendered on /components/button and shown as its source. */
import { Button, Group } from '@prismata/react';

export default function Variants() {
  return (
    <Group gap="sm" align="center" wrap>
      <Button variant="primary">Publish</Button>
      <Button>Save draft</Button>
      <Button variant="quiet">Preview</Button>
      <Button variant="danger">Delete</Button>
    </Group>
  );
}
