import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import prismataFlat from '@prismata/core/flat' with { type: 'json' };
import { parseColor } from 'react-aria-components';
import { ColorArea, ColorInput, ColorSwatch, ColorSwatchPicker, ColorSlider } from './ColorPicker.js';

/* Prismata's own seeds instead of typed hexes. A literal in a colour test is
   still a value that can drift from the palette it came from. */
const palettes = (prismataFlat as unknown as { palettes: Record<string, { seed: string }> }).palettes;
const PRISM = palettes['prism']!.seed;
const HARBOR = palettes['harbor']!.seed;
const css = (hex: string): string => parseColor(hex).toString('css');

/* Each swatch's colour is the `--pr-swatch` its chequerboard draws on top. */
const swatchColours = (root: ParentNode): string[] =>
  [...root.querySelectorAll<HTMLElement>('[style]')]
    .map((el) => el.style.getPropertyValue('--pr-swatch'))
    .filter(Boolean);

describe('ColorInput', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<ColorInput label="Brand" defaultValue={PRISM} />);
    await expectNoAxeViolations(container);
  });

  /* A picker that can only be pointed at is unusable without a pointer, and
     unusable for anybody who already knows the hex they want. */
  it('keeps the text value editable', () => {
    renderWithPrismata(<ColorInput label="Brand" defaultValue={PRISM} />);
    const field = screen.getByRole('textbox', { name: 'Brand' }) as HTMLInputElement;
    expect(field).not.toBeDisabled();
    expect(field.readOnly).toBe(false);
    expect(field.value).toBeTruthy();
  });

  /* A colour field gives its swatch no colour; the input hands it the value,
     so the swatch beside the hex is the colour the hex names. */
  it('shows its colour in the swatch', () => {
    const { container } = renderWithPrismata(<ColorInput label="Brand" defaultValue={PRISM} />);
    expect(swatchColours(container)).toEqual([css(PRISM)]);
  });

  /* A chevron that opened nothing would be a promise the field does not keep. */
  it('has no list to open without colours', () => {
    renderWithPrismata(<ColorInput label="Brand" defaultValue={PRISM} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('opens its colours, marks its own, and takes the one picked', async () => {
    const onChange = vi.fn();
    const { container } = renderWithPrismata(
      <ColorInput label="Brand" defaultValue={PRISM} colors={[{ value: PRISM }, { value: HARBOR }]} onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show colours' }));
    expect(screen.getByRole('option', { name: PRISM })).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelector('.pr-field-shell')).toHaveAttribute('data-prismata-state', 'dipped');
    await userEvent.click(screen.getByRole('option', { name: HARBOR }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0].toString('hex')).toBe(parseColor(HARBOR).toString('hex'));
    expect(screen.getByLabelText<HTMLInputElement>('Brand').value).toBe(parseColor(HARBOR).toString('hex'));
    expect(swatchColours(container)).toEqual([css(HARBOR)]);
  });

  it('still takes a colour the list does not have', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<ColorInput label="Brand" colors={[{ value: PRISM }]} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Brand'), '00A3A3{Tab}'); // prismata-allow-literal: a colour a person typed
    expect(onChange.mock.calls.at(-1)![0].toString('hex')).toBe('#00A3A3'); // prismata-allow-literal: as above
    await userEvent.click(screen.getByRole('button', { name: 'Show colours' }));
    expect(screen.queryByRole('option', { selected: true })).toBeNull();
  });

  /* Controlled, the field shows what it is given and only reports the pick. */
  it('leaves a controlled value to its owner', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<ColorInput label="Brand" value={PRISM} colors={[{ value: HARBOR }]} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Show colours' }));
    await userEvent.click(screen.getByRole('option', { name: HARBOR }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText<HTMLInputElement>('Brand').value).toBe(parseColor(PRISM).toString('hex'));
  });
});

describe('ColorSwatch', () => {
  /* Colour cannot be the only carrier, so the name is content beside it, not a
     tooltip or a title. */
  it('carries the colour name as text', () => {
    renderWithPrismata(<ColorSwatch color={PRISM} name="Prism violet" />);
    expect(screen.getByText('Prism violet')).toBeInTheDocument();
  });
});

describe('ColorSwatchPicker', () => {
  /* The name, not the hex. Nobody recognises "#7338EF" as a colour. */
  it('announces each swatch by name', () => {
    renderWithPrismata(
      <ColorSwatchPicker
        label="Palette"
        colors={[{ value: PRISM, name: 'Prism' }, { value: HARBOR, name: 'Harbor' }]}
      />,
    );
    expect(screen.getByRole('option', { name: 'Prism' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Harbor' })).toBeInTheDocument();
  });

  /* Each option is filled with its colour. */
  it('fills each option with its colour', () => {
    const { container } = renderWithPrismata(
      <ColorSwatchPicker
        label="Palette"
        colors={[{ value: PRISM, name: 'Prism' }, { value: HARBOR, name: 'Harbor' }]}
      />,
    );
    expect(swatchColours(container)).toEqual([css(PRISM), css(HARBOR)]);
  });
});

describe('the Resin thumb (R-A10)', () => {
  /* The catalogue's "Resin thumb": the thumb wears `.pr-resin`, and the picked
     colour moves from its background to the disc inside it, so the Resin fill
     is not covered. */
  it('wears Resin and keeps the picked colour in its disc', () => {
    const { container } = renderWithPrismata(<ColorArea defaultValue={PRISM} />);
    const thumb = container.querySelector<HTMLElement>('.pr-resin')!;
    expect(thumb).not.toBeNull();
    expect(thumb.style.backgroundColor).toBe('');
    expect(thumb.style.getPropertyValue('--pr-picked')).toBeTruthy();
    expect(thumb.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('ColorSlider', () => {
  /* Standalone as well as inside a picker. The catalogue lists it as its own
     component, and React Aria throws without a value when there is no picker
     above to inherit one from. */
  /* `#7338EF` is RGB and has no hue channel, so a hue slider handed a hex would
     throw. Most colours are written as hex, so the conversion happens in the
     component and not at every call site. */
  it('takes a hex for a channel that hex does not have', () => {
    renderWithPrismata(<ColorSlider channel="hue" label="Hue" defaultValue={PRISM} />);
    const slider = screen.getByRole('slider');
    expect(slider.getAttribute('aria-valuetext') ?? slider.getAttribute('aria-label') ?? '').toBeTruthy();
  });
});
