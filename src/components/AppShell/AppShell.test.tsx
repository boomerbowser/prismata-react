import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, within } from '../../test/render.js';
import { AppShell } from './AppShell.js';
import { NavLink } from '../NavLink/NavLink.js';
import { NavRail } from '../NavRail/NavRail.js';
import { AppBar } from '../AppBar/AppBar.js';

describe('AppShell', () => {
  /* The shell owns the landmarks, and "one main per view" is why the regions are
     props and not children a caller arranges. */
  it('lays out the landmarks, with exactly one main', async () => {
    const { container } = renderWithPrismata(
      <AppShell
        header={<AppBar title="Workspace" titleAs="h1" />}
        sidebar={<a href="#x">Overview</a>}
        destinations={<a href="#y">Home</a>}
      >
        <p>Content</p>
      </AppShell>,
    );
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Destinations' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  /* The board collapses the sidebar to its icons. The words leave the layout and
     stay in each link's name, so nothing a reader can focus is unnamed. */
  it('collapses to icons and keeps every destination named', () => {
    renderWithPrismata(
      <AppShell
        isCollapsed
        sidebar={<NavLink href="#x" icon={<svg />} isCurrent>Overview</NavLink>}
      >
        <p>Content</p>
      </AppShell>,
    );
    const sidebar = screen.getByRole('navigation', { name: 'Sections' });
    expect(within(sidebar).getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
  });

  it('leaves the Frost to the sidebar when a rail stands in it', () => {
    renderWithPrismata(
      <AppShell sidebar={<NavRail items={[{ id: 'a', label: 'Overview', href: '#a' }]} aria-label="Rail" />}><p>Content</p></AppShell>,
    );
    expect(screen.getByRole('navigation', { name: 'Sections' })).toHaveClass('pr-frost');
    expect(screen.getByRole('navigation', { name: 'Rail' })).not.toHaveClass('pr-frost');
  });

  /* The `footer` slot renders the `contentinfo` landmark, where a reader jumping
     by landmark finds what is true of the view, such as saved, syncing or
     offline. */
  it('renders the contentinfo landmark it promises', () => {
    renderWithPrismata(
      <AppShell footer={<p>All changes saved</p>}>
        <p>The view</p>
      </AppShell>,
    );
    expect(screen.getByRole('contentinfo')).toHaveTextContent('All changes saved');
  });

  /* With no footer content there is no landmark. An empty landmark is an entry in
     the landmark list with nothing behind it. */
  it('renders no footer when there is nothing to put in it', () => {
    renderWithPrismata(<AppShell><p>The view</p></AppShell>);
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });

});
