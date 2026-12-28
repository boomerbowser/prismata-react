/* Disabled items can be reached and are never chosen (d133l1), in every list that has them. */
import { describe, expect, it, vi } from 'vitest';
import { renderWithPrismata, screen, userEvent, waitFor } from '../test/render.js';
import { Menu, MenuItem, MenuTrigger } from '../components/Menu/index.js';
import { Button } from '../components/Button/index.js';
import { Select } from '../components/Select/index.js';
import { ComboBox } from '../components/ComboBox/index.js';
import { MultiSelect } from '../components/MultiSelect/index.js';
import { Tabs } from '../components/Tabs/index.js';
import { Transfer } from '../components/Transfer/index.js';

const fruit = [{ value: 'fig', label: 'Fig' }, { value: 'kiwi', label: 'Kiwi', isDisabled: true }, { value: 'pear', label: 'Pear' }];

describe('a disabled item', () => {
  it('takes focus in a menu, says it is disabled, and does nothing', async () => {
    const onAction = vi.fn();
    renderWithPrismata(
      <MenuTrigger>
        <Button>More</Button>
        <Menu><MenuItem>Rename</MenuItem><MenuItem isDisabled onAction={onAction}>Archive</MenuItem><MenuItem>Delete</MenuItem></Menu>
      </MenuTrigger>,
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const item = screen.getByRole('menuitem', { name: 'Archive' });
    await waitFor(() => { expect(item).toHaveFocus(); });
    expect(item).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter} ');
    await userEvent.click(item);
    expect(onAction).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('takes focus in an open select and is not chosen', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<Select label="Fruit" options={fruit} defaultValue="fig" onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => { expect(screen.getByRole('option', { name: 'Fig' })).toHaveFocus(); });
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Kiwi' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('is stepped over by a closed select, whose arrows choose', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<Select label="Fruit" options={fruit} defaultValue="fig" onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('pear');
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('fig');
  });

  it('is highlighted in a combobox and Enter leaves it', async () => {
    const onSelectionChange = vi.fn();
    renderWithPrismata(<ComboBox label="Fruit" options={fruit} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const option = await screen.findByRole('option', { name: 'Kiwi' });
    expect(input).toHaveAttribute('aria-activedescendant', option.id);
    await userEvent.keyboard('{Enter}');
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('');
  });

  it('is left out of Select all in a multi select', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<MultiSelect label="Fruit" options={fruit} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /Fruit/ }));
    (await screen.findByRole('option', { name: 'Fig' })).focus();
    await userEvent.keyboard('{Control>}a{/Control}');
    expect(onChange).toHaveBeenLastCalledWith(['fig', 'pear']);
  });

  it('takes focus in a tab strip without opening', async () => {
    renderWithPrismata(<Tabs label="Plan" items={[{ id: 'a', label: 'Draft', content: 'One' }, { id: 'b', label: 'Locked', content: 'Two', isDisabled: true }, { id: 'c', label: 'Sent', content: 'Three' }]} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Locked' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Draft' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Sent' })).toHaveAttribute('aria-selected', 'true');
  });

  it('stays where it is in a transfer list', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<Transfer items={fruit} sourceLabel="Available" targetLabel="Chosen" onChange={onChange} />);
    const option = screen.getByRole('option', { name: 'Kiwi' });
    screen.getByRole('option', { name: 'Fig' }).focus();
    await userEvent.keyboard('{ArrowDown} ');
    expect(option).toHaveFocus();
    expect(option).toHaveAttribute('aria-selected', 'false');
  });
});
