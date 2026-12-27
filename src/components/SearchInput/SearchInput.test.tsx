import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrismataProvider } from '../../theme/PrismataProvider.js';
import { SearchInput } from './SearchInput.js';

afterEach(cleanup);

describe('SearchInput', () => {
  it('has a clear control only while there is something to clear', async () => {
    const user = userEvent.setup();
    render(<PrismataProvider><SearchInput label="Search reports" /></PrismataProvider>);
    const field = screen.getByRole('searchbox', { name: 'Search reports' });
    expect(screen.queryByRole('button', { hidden: true })).toBeNull();

    await user.type(field, 'Quarterly');
    await user.click(screen.getByRole('button', { name: /clear/i, hidden: true }));
    expect((field as HTMLInputElement).value).toBe('');
    expect(document.activeElement).toBe(field);
    expect(screen.queryByRole('button', { hidden: true })).toBeNull();
  });
});
