import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.js';
import { renderWithPrismata, screen, userEvent } from '../../test/render.js';
import { TagsInput } from './TagsInput.js';

describe('TagsInput', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderWithPrismata(<TagsInput label="Topics" defaultValue={['design']} />);
    await expectNoAxeViolations(container);
  });

  it('commits a value on a delimiter', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<TagsInput label="Topics" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Topics' }), 'design,');
    expect(onChange).toHaveBeenLastCalledWith(['design']);
  });

  /* A chip appearing is a visual event. Without an announcement the field appears
     to swallow what was typed. */
  it('announces an addition and a removal', async () => {
    renderWithPrismata(<TagsInput label="Topics" />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Topics' }), 'design{Enter}');
    expect(screen.getByRole('status').textContent).toContain('design added');

    screen.getByRole('option', { name: 'design' }).focus();
    await userEvent.keyboard('{Delete}');
    expect(screen.getByRole('status').textContent).toContain('design removed');
  });

  /* A refused value is reported, so a keypress never appears to do nothing. */
  it('refuses a duplicate and says why', async () => {
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['design']} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Topics' }), 'design{Enter}');
    expect(screen.getByRole('alert').textContent).toContain('already here');
  });

  it('refuses past the limit and says why', async () => {
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['a', 'b']} maxTags={2} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Topics' }), 'c{Enter}');
    expect(screen.getByRole('alert').textContent).toMatch(/most you can add/);
  });

  /* Removing the last chip destroys the element that had focus, and the browser
     then focuses the body, which drops a keyboard user out of the form. */
  it('returns focus to the entry after a removal', async () => {
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['design']} />);
    screen.getByRole('option', { name: 'design' }).focus();
    await userEvent.keyboard('{Delete}');
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Topics' }));
  });

  /* The gesture every field of this shape has, and the one people reach for. */
  it('removes the last chip on backspace in an empty field', async () => {
    const onChange = vi.fn();
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['a', 'b']} onChange={onChange} />);
    const entry = screen.getByRole('textbox', { name: 'Topics' });
    entry.focus();
    await userEvent.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith(['a']);
  });

  /* One list and one stop, whatever is in it (d133l1). */
  it('is one tab stop, with the arrows along the chips and out to the entry', async () => {
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['a', 'b', 'c']} />);
    expect(screen.getByRole('listbox', { name: 'Topics' })).toHaveAttribute('aria-orientation', 'horizontal');
    await userEvent.tab();
    expect(screen.getByRole('option', { name: 'c' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('option', { name: 'a' })).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(screen.getByRole('textbox', { name: 'Topics' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('option', { name: 'c' })).toHaveFocus();
  });

  it('keeps focus in the list when a chip in it is removed', async () => {
    renderWithPrismata(<TagsInput label="Topics" defaultValue={['a', 'b', 'c']} />);
    screen.getByRole('option', { name: 'b' }).focus();
    await userEvent.keyboard('{Delete}');
    expect(screen.getByRole('option', { name: 'c' })).toHaveFocus();
    await userEvent.keyboard('{Backspace}');
    expect(screen.getByRole('option', { name: 'a' })).toHaveFocus();
  });
});
