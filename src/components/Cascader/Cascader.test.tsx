import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { renderWithPrismata, screen, waitFor } from '../../test/render.js';
import { Cascader } from './Cascader.js';

const PLACES = [
  {
    value: 'gb',
    label: 'United Kingdom',
    children: [
      { value: 'sct', label: 'Scotland', children: [{ value: 'edi', label: 'Edinburgh' }] },
      { value: 'wls', label: 'Wales' },
    ],
  },
];

describe('Cascader', () => {
  /* The trigger is the field's shell and plays the field recipes (R-A3). */
  it('plays field-focus on its shell when focused', async () => {
    const user = userEvent.setup();
    const { container } = renderWithPrismata(<Cascader label="Location" options={PLACES} />);
    await user.tab();
    expect(screen.getByRole('combobox', { name: /Location/ })).toHaveFocus();
    /* The trigger is the well inside the shell, and the shell plays the motion. */
    const shell = container.querySelector<HTMLElement>('.pr-field-shell');
    expect(shell?.dataset['prMotionName']).toBe('field-focus');
  });

  it('plays field-invalid when an error arrives, and field-valid when it goes', () => {
    const { container, rerenderWithPrismata } = renderWithPrismata(<Cascader label="Location" options={PLACES} />);
    const shell = () => container.querySelector<HTMLElement>('.pr-field-shell') as HTMLElement;
    rerenderWithPrismata(<Cascader label="Location" options={PLACES} errorMessage="Choose a city." />);
    expect(shell().dataset['prMotionName']).toBe('field-invalid');
    expect(shell()).toHaveAttribute('data-invalid');
    rerenderWithPrismata(<Cascader label="Location" options={PLACES} />);
    expect(shell().dataset['prMotionName']).toBe('field-valid');
  });

  /* A column is named after the option it hangs from, so its name gives its
     subject. "Top level", "Level 2" and "Level 3" gave only its position. */
  it('names each column after what it is a list of', async () => {
    renderWithPrismata(
      <Cascader label="Location" options={PLACES} defaultValue={['gb', 'sct']} />,
    );
    await userEvent.click(screen.getByRole('combobox', { name: /Location/ }));

    expect(screen.getByRole('listbox', { name: 'Location' })).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'United Kingdom' })).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Scotland' })).toBeInTheDocument();
    expect(screen.queryByRole('listbox', { name: /^Level / })).toBeNull();
  });

  it("takes the product's own names for the levels", async () => {
    renderWithPrismata(
      <Cascader
        label="Location"
        options={PLACES}
        defaultValue={['gb']}
        columnLabels={['Country', 'Region']}
      />,
    );
    await userEvent.click(screen.getByRole('combobox', { name: /Location/ }));
    expect(screen.getByRole('listbox', { name: 'Country' })).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Region' })).toBeInTheDocument();
  });

  /* The trigger shows the whole path. "Edinburgh" alone loses what
     disambiguates it. */
  it('shows the whole path on the trigger', () => {
    renderWithPrismata(
      <Cascader label="Location" options={PLACES} defaultValue={['gb', 'sct', 'edi']} />,
    );
    expect(screen.getByRole('combobox', { name: /Location/ }).textContent)
      .toContain('United Kingdom / Scotland / Edinburgh');
  });

  /* Left and Right are the columns, Up and Down the options in one (d133l1). */
  it('goes into a branch with Right and back out with Left', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<Cascader label="Location" options={PLACES} onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    screen.getByRole('option', { name: /^United Kingdom/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(['gb']);
    await waitFor(() => { expect(screen.getByRole('option', { name: /^Scotland/ })).toHaveFocus(); });
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('option', { name: /^United Kingdom/ })).toHaveFocus();
  });
});
