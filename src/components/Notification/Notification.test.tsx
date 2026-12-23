import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Notification } from './Notification.js';

describe('Notification', () => {
  /* The board draws the unread title heavier with a 10pt info-ink mark before it
     (build.js notificationCell), which supersedes the earlier no-mark rule. */
  it('marks unread with the heavier weight and the info-ink mark the board draws', () => {
    const { container } = renderWithPrismata(
      <ul>
        <Notification unread title="Build failed" />
        <Notification title="Build passed" />
      </ul>,
    );
    const [unread, read] = Array.from(container.querySelectorAll('li'));
    expect(unread!.querySelector('[class*="_mark_"]')).not.toBeNull();
    expect(read!.querySelector('[class*="_mark_"]')).toBeNull();
  });

  /* A screen reader does not read out weight, so it is said in words too. */
  it('says "unread" for a reader who cannot see the weight', () => {
    renderWithPrismata(<ul><Notification unread title="Build failed" /></ul>);
    expect(screen.getByRole('listitem', { name: /^Unread\.\s*Build failed$/ })).toBeInTheDocument();
  });

  it('does not say it when it is read', () => {
    renderWithPrismata(<ul><Notification title="Build failed" /></ul>);
    expect(screen.getByRole('listitem', { name: 'Build failed' })).toBeInTheDocument();
  });

  /* The words are the caller's, because "3 minutes ago" has to be in the
     reader's language and has to age. The machine-readable stamp is the
     element's. */
  it('carries a machine-readable time beside the words', () => {
    const { container } = renderWithPrismata(
      <ul>
        <Notification title="Build failed" dateTime="2026-09-23T09:15:00Z" timestamp="3 minutes ago" />
      </ul>,
    );
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-09-23T09:15:00Z');
  });

  it('has no axe violations', async () => {
    const { container } = renderWithPrismata(
      <ul><Notification unread title="Build failed" timestamp="3 minutes ago" /></ul>,
    );
    await expectNoAxeViolations(container);
  });
});
