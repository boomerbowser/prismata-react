/* The card, read as code (design/docs-site, the Home boards). Each part of a
 * running card has the line of JSX that draws it: level with it where there is
 * room beside the card, and above it on a phone.
 *
 * The line is written from the element itself, so it can't say something the
 * part doesn't do. */
import type { ReactElement, ReactNode } from 'react';
import { Button, Card, Group, Text, TextInput, Title, Workspace } from '@prismata/react';
import { highlight } from '../_site/highlight';

function lineFor(name: string, element: ReactElement, shown: string[]): string {
  const props = element.props as Record<string, unknown>;
  const attributes = shown.map((key) => {
    if (typeof props[key] !== 'string') throw new Error(`<${name}> on the home page has no ${key} to show`);
    return ` ${key}="${props[key]}"`;
  });
  return `<${name}${attributes.join('')}${props['children'] === undefined ? ' />' : '>'}`;
}

function Part({ line, children }: { line: string; children: ReactNode }) {
  return (
    <div className="card-part">
      <p className="card-line" aria-hidden="true"><code>{highlight(line)}</code></p>
      {children}
    </div>
  );
}

const text = <Text tone="muted">Anyone you add can edit this board.</Text>;
const field = <TextInput label="Invite" placeholder="Name or email" />;
const invite = <Button variant="primary">Invite</Button>;

export function SignatureCard() {
  return (
    <figure className="card-as-code">
      <figcaption className="visually-hidden">A card made with Card, Text, TextInput and Button. It works: try it.</figcaption>
      <Workspace panes={[{
        id: 'invite',
        label: 'Invite your team',
        children: (
          <>
            <Part line={lineFor('Text', text, ['tone'])}>
              <Card>
                <Title level={2} step="heading">Invite your team</Title>
                {text}
              </Card>
            </Part>
            <Part line={lineFor('TextInput', field, ['label'])}>{field}</Part>
            <Part line={lineFor('Button', invite, ['variant'])}>
              <Group gap="md"><Button>Copy link</Button>{invite}</Group>
            </Part>
          </>
        ),
      }]} />
    </figure>
  );
}
