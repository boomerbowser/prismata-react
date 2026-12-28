import { describe, expect, it } from 'vitest';
import { renderWithPrismata, screen } from '../../test/render.js';
import { Checkbox, Radio, RadioGroup } from '../Checkbox/Checkbox.js';
import { SearchInput } from '../SearchInput/SearchInput.js';
import { TextInput } from '../TextInput/TextInput.js';
import { Select } from '../Select/Select.js';

/* What these inputs hand to core, so core's recipes draw them: the choice box's
   class and `aria-checked`, the field shell's signal and busy attributes, and
   the `state` prop's attribute. */
describe('inputs on core', () => {
  it('draws a checkbox on core\'s choice recipe, with the checked state in aria', () => {
    const { container } = renderWithPrismata(<Checkbox defaultSelected>Email me</Checkbox>);
    const box = container.querySelector('.pr-choice');
    expect(box).not.toBeNull();
    expect(box?.getAttribute('aria-checked')).toBe('true');
  });

  it('draws a radio the same way', () => {
    const { container } = renderWithPrismata(
      <RadioGroup label="By" defaultValue="a"><Radio value="a">A</Radio><Radio value="b">B</Radio></RadioGroup>,
    );
    const boxes = [...container.querySelectorAll('.pr-choice')];
    expect(boxes.map((b) => b.getAttribute('aria-checked'))).toEqual(['true', 'false']);
  });

  it('puts the invalid signal on the field shell', () => {
    const { container } = renderWithPrismata(<TextInput label="Name" isInvalid errorMessage="Required" />);
    expect(container.querySelector('.pr-field-shell')?.getAttribute('data-prismata-signal')).toBe('danger');
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('shows core\'s loading ring in a busy search field', () => {
    const { container } = renderWithPrismata(<SearchInput label="Search" isLoading />);
    expect(container.querySelector('.pr-field-shell')?.getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('.pr-loading-ring')).not.toBeNull();
  });

  it('takes the optional state prop', () => {
    const { container } = renderWithPrismata(<TextInput label="Name" state="focus" />);
    expect(container.querySelector('.pr-field-shell')?.getAttribute('data-prismata-state')).toBe('focus');
  });

  it('draws a select trigger inside the shell', () => {
    const { container } = renderWithPrismata(
      <Select label="Country" options={[{ value: 'pt', label: 'Portugal' }]} defaultSelectedKey="pt" />,
    );
    expect(container.querySelector('.pr-field-shell button')).not.toBeNull();
  });
});
