import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithPrismata, screen, userEvent } from '../test/render.js';
import { TextInput } from '../components/TextInput/index.js';

const shell = (): Element => screen.getByRole('textbox').closest('.pr-field-shell')!;
const over = (pointerType: string): void => { fireEvent.pointerEnter(shell(), { pointerType }); };

describe('useHoverBend', () => {
  it('bends the shell while the pointer is over it', () => {
    renderWithPrismata(<TextInput label="Name" />);
    over('mouse');
    expect(shell()).toHaveAttribute('data-prismata-state', 'convex');
    fireEvent.pointerLeave(shell(), { pointerType: 'mouse' });
    expect(shell()).not.toHaveAttribute('data-prismata-state');
  });

  /* A phone leaves `:hover` on whatever was tapped last. */
  it('does not bend for a finger', () => {
    renderWithPrismata(<TextInput label="Name" />);
    over('touch');
    expect(shell()).not.toHaveAttribute('data-prismata-state');
  });

  /* The ring and the convex face are shadows of the same shell. */
  it('gives way to the focus ring', async () => {
    renderWithPrismata(<TextInput label="Name" />);
    over('mouse');
    await userEvent.setup().tab();
    expect(shell()).not.toHaveAttribute('data-prismata-state');
  });

  it('leaves a disabled field, and one that is only read, as they are', () => {
    const { rerenderWithPrismata } = renderWithPrismata(<TextInput label="Name" isDisabled />);
    over('mouse');
    expect(shell()).not.toHaveAttribute('data-prismata-state');
    rerenderWithPrismata(<TextInput label="Name" isReadOnly />);
    over('mouse');
    expect(shell()).not.toHaveAttribute('data-prismata-state');
  });
});
