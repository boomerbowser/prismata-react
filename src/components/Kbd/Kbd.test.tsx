import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Kbd } from './Kbd.js';

describe('Kbd', () => {
  it('is a real kbd element', () => {
    const { container } = renderWithPrismata(<Kbd>Enter</Kbd>);
    expect(container.querySelector('kbd')).toHaveTextContent('Enter');
  });

  /* 6A (16 December 2026): a cap is static, so its Haze is framed in Frost. */
  it('is framed in Frost, not Resin', () => {
    const { container } = renderWithPrismata(<Kbd>K</Kbd>);
    expect(container.querySelector('kbd')).toHaveClass('pr-frost-haze');
    expect(container.querySelector('kbd')).not.toHaveClass('pr-resin-haze');
  });

  /* A cap reading "⌘" tells a screen-reader user nothing and a Windows user the
     wrong thing, so the spelled name is what is announced. */
  it('announces the spelled name when the cap shows a symbol', () => {
    const { container } = renderWithPrismata(<Kbd name="Command">⌘</Kbd>);
    expect(screen.getByText('⌘')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('kbd')).toHaveTextContent('Command');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(
      <p>Press <Kbd name="Command">⌘</Kbd> and <Kbd>K</Kbd>.</p>,
    );
    await expectNoAxeViolations(container);
  });
});
