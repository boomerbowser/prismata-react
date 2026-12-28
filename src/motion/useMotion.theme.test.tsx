import { useEffect } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PrismataProvider } from '../theme/PrismataProvider.js';
import { useContinuous } from './useContinuous.js';
import { useMotion } from './useMotion.js';

afterEach(cleanup);

/* What a toast, a drawer and a list row do: play their entrance once, in an
   effect that lists `play`. */
function Arrives({ log }: { log: string[] }) {
  const [scope, play] = useMotion();
  useEffect(() => { log.push('menu-in'); void play('menu-in'); }, [play, log]);
  return <div ref={scope as never} />;
}
function Loader() {
  return <div data-testid="loader" ref={useContinuous('activity-turn', true) as never} />;
}

describe('a change of theme', () => {
  it('is not an arrival: nothing replays', () => {
    const log: string[] = [];
    const { rerender } = render(<PrismataProvider palette="prism"><Arrives log={log} /></PrismataProvider>);
    const before = log.length;
    rerender(<PrismataProvider palette="harbor" mode="dark"><Arrives log={log} /></PrismataProvider>);
    rerender(<PrismataProvider palette="harbor" mode="dark" motionSpeed={0.5} direction="rtl"><Arrives log={log} /></PrismataProvider>);
    expect(log).toHaveLength(before);
  });

  it('still reaches a loop that is running', () => {
    const { rerender, getByTestId } = render(<PrismataProvider><Loader /></PrismataProvider>);
    expect(getByTestId('loader').dataset['prMotionState']).toBe('running');
    rerender(<PrismataProvider reduceMotion><Loader /></PrismataProvider>);
    expect(getByTestId('loader').dataset['prMotionState']).toBe('instant');
    rerender(<PrismataProvider><Loader /></PrismataProvider>);
    expect(getByTestId('loader').dataset['prMotionState']).toBe('running');
  });
});
