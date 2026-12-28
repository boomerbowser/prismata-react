/* "Every state, as the board": the inputs category, in the order and under the
 * names of the baseline's boards (`04 Actions and inputs`), one story per board.
 *
 * A state reaches core through the DOM wherever the DOM can say it: `isInvalid`
 * is `aria-invalid`, `isDisabled` is `disabled`, `isReadOnly` is `readonly`,
 * a checked box is `aria-checked`. Hover, press and focus are real states a
 * pointer or a key puts on a control, which a still page cannot hold, so the
 * `state` prop draws them on purpose (R4-2): `convex` is hover, `dipped` is
 * pressed, `focus` is focus, `held` is loading.
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { TextInput } from '../TextInput/TextInput.js';
import { TextArea } from '../TextArea/TextArea.js';
import { NumberInput } from '../NumberInput/NumberInput.js';
import { PasswordInput } from '../PasswordInput/PasswordInput.js';
import { SearchInput } from '../SearchInput/SearchInput.js';
import { MaskInput } from '../MaskInput/MaskInput.js';
import { JsonInput } from '../JsonInput/JsonInput.js';
import { PinInput } from '../PinInput/PinInput.js';
import { TagsInput, TokenField } from '../TagsInput/TagsInput.js';
import { DateInput, TimeInput, DatePicker, DateRangePicker, DateTimePicker, MonthPicker, YearPicker, DigitalClock } from '../DatePicker/DatePicker.js';
import { Calendar, RangeCalendar } from '../Calendar/Calendar.js';
import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date';
import { ColorInput, ColorArea, ColorSlider, ColorWheel, ColorSwatch, ColorSwatchPicker } from '../ColorPicker/ColorPicker.js';
import { Select, NativeSelect } from '../Select/Select.js';
import { ComboBox, Autocomplete } from '../ComboBox/ComboBox.js';
import { MultiSelect } from '../MultiSelect/MultiSelect.js';
import { Cascader } from '../Cascader/Cascader.js';
import { Transfer } from '../Transfer/Transfer.js';
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from '../Checkbox/Checkbox.js';
import { Switch } from '../Switch/Switch.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Chip } from '../Chip/Chip.js';
import { Rating } from '../Rating/Rating.js';
import { Slider, RangeSlider } from '../Slider/Slider.js';
import { AngleSlider, Knob } from '../AngleSlider/AngleSlider.js';
import { FileInput, DropZone, Upload, UploadZone } from '../FileInput/FileInput.js';
import { FormField, Fieldset, HelperText } from './FormField.js';
import { RichTextSurface, Mentions } from '../RichTextSurface/RichTextSurface.js';
import styles from './InputsBoard.stories.module.scss';

const meta = {
  title: 'Inputs/Every state, as the board',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const COLOURS = ['#6E5BFF', '#00A3A3', '#F25F5C'].map((value) => ({ value })); // prismata-allow-literal: colours a person picks from, not design values

/* The specimens vary by component, so the board's rows take any props. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = ComponentType<any>;

interface Column { name: string; props: Record<string, unknown> }

function Board({ rows }: { rows: { name: string; note?: string; component: Any; columns: readonly Column[] }[] }): React.JSX.Element {
  return (
    <div className={styles['board']}>
      {rows.map((row) => (
        <section key={row.name} className={styles['row']}>
          <header className={styles['rowHead']}>
            <h3>{row.name}</h3>
            {row.note ? <p>{row.note}</p> : null}
          </header>
          <div className={styles['cells']}>
            {row.columns.map((column) => {
              const Component = row.component;
              return (
                <figure key={column.name} className={styles['cell']}>
                  <figcaption>{column.name}</figcaption>
                  <Component {...column.props} />
                </figure>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

const SIGNAL = 'Check this field';

/* The text fields' seven states, from the board. */
const fieldStates = (value: Record<string, unknown>): Column[] => [
  { name: 'idle · rest', props: {} },
  { name: 'hover · convex', props: { state: 'convex' } },
  { name: 'focus · focus', props: { state: 'focus' } },
  { name: 'filled · content', props: { ...value } },
  { name: 'invalid · signal', props: { ...value, isInvalid: true, errorMessage: SIGNAL } },
  { name: 'disabled · quiet', props: { isDisabled: true } },
  { name: 'read-only · content', props: { ...value, isReadOnly: true } },
];

export const TextFields: Story = {
  render: () => (
    <Board
      rows={[
        { name: 'Text input', component: TextInput, columns: fieldStates({ defaultValue: 'Meridian' }).map((c) => ({ ...c, props: { label: 'Name', placeholder: 'Your name', ...c.props } })) },
        { name: 'Textarea', component: TextArea, columns: fieldStates({ defaultValue: 'Ships on Friday after the copy review.' }).map((c) => ({ ...c, props: { label: 'Notes', placeholder: 'Notes', ...c.props } })) },
        { name: 'Number input', component: NumberInput, columns: fieldStates({ defaultValue: 4 }).map((c) => ({ ...c, props: { label: 'Seats', minValue: 0, maxValue: 9, placeholder: '0', ...c.props } })) },
        { name: 'Password input', component: PasswordInput, columns: fieldStates({ defaultValue: 'hunter2hunter2' }).map((c) => ({ ...c, props: { label: 'Password', placeholder: 'Password', ...c.props } })) },
        {
          name: 'Search input',
          component: SearchInput,
          columns: [
            ...fieldStates({ defaultValue: 'Portugal' }).map((c) => ({ ...c, props: { label: 'Search', placeholder: 'Search', ...c.props } })),
            { name: 'loading · held', props: { label: 'Search', defaultValue: 'Portugal', isLoading: true } },
          ],
        },
        { name: 'Mask input', component: MaskInput, columns: fieldStates({ defaultValue: '4111 1111 1111 1111' }).map((c) => ({ ...c, props: { label: 'Card', mask: '#### #### #### ####', placeholder: '0000 0000 0000 0000', ...c.props } })) },
        { name: 'JSON input', component: JsonInput, columns: fieldStates({ defaultValue: '{ "ok": true }' }).map((c) => ({ ...c, props: { label: 'Payload', ...c.props } })) },
        { name: 'PIN input', component: PinInput, columns: [{ name: 'idle · rest', props: { label: 'Code', length: 4 } }, { name: 'filled · content', props: { label: 'Code', length: 4, defaultValue: '1234' } }, { name: 'invalid · signal', props: { label: 'Code', length: 4, defaultValue: '1234', isInvalid: true, errorMessage: SIGNAL } }, { name: 'disabled · quiet', props: { label: 'Code', length: 4, isDisabled: true } }] },
        { name: 'Tags input', component: TagsInput, columns: [{ name: 'idle · rest', props: { label: 'Labels', placeholder: 'Add a label' } }, { name: 'filled · content', props: { label: 'Labels', defaultValue: ['Design', 'Web'] } }, { name: 'invalid · signal', props: { label: 'Labels', defaultValue: ['Design', 'Web'], isInvalid: true, errorMessage: SIGNAL } }, { name: 'disabled · quiet', props: { label: 'Labels', defaultValue: ['Design'], isDisabled: true } }] },
        { name: 'Token field', component: TokenField, columns: [{ name: 'idle · rest', props: { label: 'Recipients', placeholder: 'Add a recipient' } }, { name: 'filled · content', props: { label: 'Recipients', defaultValue: ['Ana', 'Luis'] } }, { name: 'disabled · quiet', props: { label: 'Recipients', defaultValue: ['Ana'], isDisabled: true } }] },
        { name: 'Colour input', component: ColorInput, columns: [{ name: 'idle · rest', props: { label: 'Colour', placeholder: 'Pick a colour', colors: COLOURS } }, { name: 'filled · content', props: { label: 'Colour', defaultValue: '#6E5BFF', colors: COLOURS } }, { name: 'invalid · signal', props: { label: 'Colour', defaultValue: '#6E5BFF', colors: COLOURS, errorMessage: SIGNAL, isInvalid: true } }, { name: 'disabled · quiet', props: { label: 'Colour', placeholder: 'Pick a colour', colors: COLOURS, isDisabled: true } }] }, // prismata-allow-literal: a colour a person picked, not a design value
        { name: 'Date input', component: DateInput, columns: fieldStates({}).map((c) => ({ ...c, props: { label: 'Date', ...c.props } })).filter((c) => !/read-only|filled/.test(c.name)) },
        { name: 'Time input', component: TimeInput, columns: fieldStates({}).map((c) => ({ ...c, props: { label: 'Time', ...c.props } })).filter((c) => !/read-only|filled/.test(c.name)) },
      ]}
    />
  ),
};

const OPTIONS = [
  { value: 'no', label: 'Norway' },
  { value: 'pt', label: 'Portugal' },
  { value: 'es', label: 'Spain' },
];
const PEOPLE = [
  { value: 'ana', label: 'Ana Reis' },
  { value: 'luis', label: 'Luis Prado' },
  { value: 'mia', label: 'Mia Chen' },
];
const TREE = [
  { value: 'eu', label: 'Europe', children: [{ value: 'pt', label: 'Portugal', children: [{ value: 'lis', label: 'Lisbon' }] }, { value: 'es', label: 'Spain' }] },
  { value: 'as', label: 'Asia' },
];

const closed = (base: Record<string, unknown>, filled: Record<string, unknown>): Column[] => [
  { name: 'idle · rest', props: { ...base } },
  { name: 'focus · focus', props: { ...base, state: 'focus' } },
  { name: 'filled · content', props: { ...base, ...filled } },
  { name: 'invalid · signal', props: { ...base, ...filled, isInvalid: true, errorMessage: SIGNAL } },
  { name: 'disabled · quiet', props: { ...base, isDisabled: true } },
];

export const Selects: Story = {
  name: 'Selects (closed; the open lists are in their own stories)',
  render: () => (
    <Board
      rows={[
        { name: 'Select', component: Select, columns: closed({ label: 'Country', options: OPTIONS }, { defaultSelectedKey: 'pt' }) },
        { name: 'Native select', component: NativeSelect, columns: [{ name: 'at-rest · rest', props: { label: 'Country', children: OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>) } }, { name: 'invalid · signal', props: { label: 'Country', defaultValue: 'pt', 'aria-invalid': true, errorMessage: SIGNAL, children: OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>) } }, { name: 'disabled · quiet', props: { label: 'Country', disabled: true, children: OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>) } }] },
        { name: 'Combobox', component: ComboBox, columns: [...closed({ label: 'Assignee', options: PEOPLE, placeholder: 'Type a name' }, { defaultInputValue: 'Ana Reis' }), { name: 'loading · held', props: { label: 'Assignee', options: PEOPLE, isLoading: true } }] },
        { name: 'Autocomplete', component: Autocomplete, columns: closed({ label: 'City', options: PEOPLE, placeholder: 'Start typing' }, { defaultInputValue: 'Lisbon' }) },
        { name: 'Multi select', component: MultiSelect, columns: [{ name: 'idle · rest', props: { label: 'Labels', options: OPTIONS } }, { name: 'filled · content', props: { label: 'Labels', options: OPTIONS, defaultValue: ['no', 'pt'] } }, { name: 'at-limit · signal', props: { label: 'Labels', options: OPTIONS, defaultValue: ['no', 'pt', 'es'], maxSelected: 3 } }, { name: 'invalid · signal', props: { label: 'Labels', options: OPTIONS, defaultValue: ['no'], isInvalid: true, errorMessage: SIGNAL } }, { name: 'disabled · quiet', props: { label: 'Labels', options: OPTIONS, isDisabled: true } }] },
        { name: 'Cascader', component: Cascader, columns: [{ name: 'idle · rest', props: { label: 'Region', options: TREE } }, { name: 'complete · content', props: { label: 'Region', options: TREE, defaultValue: ['eu', 'pt', 'lis'] } }, { name: 'disabled · quiet', props: { label: 'Region', options: TREE, isDisabled: true } }] },
        { name: 'Transfer', component: Transfer, columns: [{ name: 'default · rest', props: { items: [{ value: 'ana', label: 'Ana' }, { value: 'luis', label: 'Luis' }, { value: 'zoe', label: 'Zoe' }, { value: 'mia', label: 'Mia' }], defaultValue: ['mia'] } }, { name: 'empty · content', props: { items: [{ value: 'mia', label: 'Mia' }], defaultValue: ['mia'] } }, { name: 'disabled · quiet', props: { items: [{ value: 'ana', label: 'Ana' }, { value: 'mia', label: 'Mia' }], defaultValue: ['mia'], isDisabled: true } }] },
      ]}
    />
  ),
};

/* The open lists, one at a time: each is a popup on its own plane, and two open
   at once would cover each other. */
export const SelectOpen: Story = { render: () => <div className={styles['open']}><Select label="Country" options={OPTIONS} defaultSelectedKey="pt" defaultOpen /></div> };
/* A combobox opens by being used: the play function presses its disclosure. */
export const ComboboxOpen: Story = {
  render: () => <div className={styles['open']}><ComboBox label="Assignee" options={PEOPLE} defaultSelectedKey="luis" /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('button')?.click(); },
};
export const MultiSelectOpen: Story = {
  render: () => <div className={styles['open']}><MultiSelect label="Labels" options={OPTIONS} defaultValue={['pt']} /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector<HTMLElement>('button[aria-labelledby]')?.click(); },
};
export const CascaderOpen: Story = {
  render: () => <div className={styles['open']}><Cascader label="Region" options={TREE} defaultValue={['eu', 'pt']} /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('button')?.click(); },
};

const SEGMENTS = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
const choice = (children: ReactNode): ReactNode => children;

export const Choices: Story = {
  render: () => (
    <Board
      rows={[
        { name: 'Checkbox', component: Checkbox, columns: [{ name: 'unchecked · rest', props: { children: 'Email me updates' } }, { name: 'checked · dipped', props: { children: 'Email me updates', defaultSelected: true } }, { name: 'indeterminate · dipped', props: { children: 'Email me updates', isIndeterminate: true } }, { name: 'disabled · quiet', props: { children: 'Email me updates', isDisabled: true } }, { name: 'invalid · signal', props: { children: 'Email me updates', isInvalid: true } }] },
        { name: 'Radio', component: RadioGroup, columns: [{ name: 'unselected · rest', props: { label: 'Notify me by', children: choice(<Radio value="weekly">Weekly</Radio>) } }, { name: 'selected · dipped', props: { label: 'Notify me by', defaultValue: 'weekly', children: choice(<Radio value="weekly">Weekly</Radio>) } }, { name: 'invalid · signal', props: { label: 'Notify me by', isInvalid: true, errorMessage: SIGNAL, children: choice(<Radio value="weekly">Weekly</Radio>) } }, { name: 'disabled · quiet', props: { label: 'Notify me by', isDisabled: true, children: choice(<Radio value="weekly">Weekly</Radio>) } }] },
        { name: 'Checkbox group', component: CheckboxGroup, columns: [{ name: 'default · rest', props: { label: 'Notify me by', defaultValue: ['email'], children: choice(<><Checkbox value="email">Email</Checkbox><Checkbox value="text">Text</Checkbox><Checkbox value="post">Post</Checkbox></>) } }, { name: 'invalid · signal', props: { label: 'Notify me by', defaultValue: ['email'], isInvalid: true, errorMessage: 'Choose one', children: choice(<><Checkbox value="email">Email</Checkbox><Checkbox value="text">Text</Checkbox></>) } }] },
        { name: 'Radio group', component: RadioGroup, columns: [{ name: 'default · rest', props: { label: 'Notify me by', defaultValue: 'email', children: choice(<><Radio value="email">Email</Radio><Radio value="text">Text</Radio><Radio value="post">Post</Radio></>) } }, { name: 'invalid · signal', props: { label: 'Notify me by', isInvalid: true, errorMessage: 'Choose one', children: choice(<><Radio value="email">Email</Radio><Radio value="text">Text</Radio></>) } }] },
        { name: 'Switch', component: Switch, columns: [{ name: 'off · rest', props: { children: 'Wi-Fi' } }, { name: 'on · dipped', props: { children: 'Wi-Fi', defaultSelected: true } }, { name: 'disabled · quiet', props: { children: 'Wi-Fi', isDisabled: true } }] },
        { name: 'Segmented control', component: SegmentedControl, columns: [
          { name: 'default · rest', props: { label: 'Range', options: SEGMENTS } },
          { name: 'selected · dipped', props: { label: 'Range', defaultValue: 'week', options: SEGMENTS } },
          { name: 'disabled · quiet', props: { label: 'Range', defaultValue: 'day', isDisabled: true, options: SEGMENTS } },
        ] },
        { name: 'Chip', component: Chip, columns: [{ name: 'default · rest', props: { children: 'Design' } }, { name: 'selected · dipped', props: { children: 'Design', isSelectable: true, defaultSelected: true } }, { name: 'removable · content', props: { children: 'Design', onRemove: () => undefined, removeLabel: 'Remove Design' } }, { name: 'disabled · quiet', props: { children: 'Design', isSelectable: true, isDisabled: true } }] },
        { name: 'Rating', component: Rating, columns: [{ name: 'empty · content', props: { label: 'Rate', defaultValue: 0 } }, { name: 'filled · content', props: { label: 'Rate', defaultValue: 4 } }, { name: 'read-only · content', props: { label: 'Rate', value: 3.5, isReadOnly: true } }, { name: 'disabled · quiet', props: { label: 'Rate', defaultValue: 2, isDisabled: true } }] },
        { name: 'Colour swatch', component: ColorSwatch, columns: [{ name: 'at-rest · rest', props: { color: '#6E5BFFB3', name: 'Violet' } }] }, // prismata-allow-literal: a colour a person picked, not a design value
        { name: 'Colour swatch picker', component: ColorSwatchPicker, columns: [{ name: 'idle · rest', props: { label: 'Colour', defaultValue: '#6E5BFF', colors: [{ value: '#6E5BFF', name: 'Violet' }, { value: '#00A3A3', name: 'Teal' }, { value: '#F25F5C', name: 'Coral' }, { value: '#F2C14ECC', name: 'Amber' }] } }, { name: 'selected · dipped', props: { label: 'Colour', defaultValue: '#00A3A3', colors: [{ value: '#6E5BFF', name: 'Violet' }, { value: '#00A3A3', name: 'Teal' }, { value: '#F25F5C', name: 'Coral' }, { value: '#F2C14ECC', name: 'Amber' }] } }] }, // prismata-allow-literal: a colour a person picked, not a design value
      ]}
    />
  ),
};

const DAY = new CalendarDate(2026, 12, 16);
const SPAN = { start: new CalendarDate(2026, 12, 14), end: new CalendarDate(2026, 12, 18) };

export const Pickers: Story = {
  render: () => (
    <Board
      rows={[
        {
          name: 'Date picker',
          note: 'Resin surface, Haze day cells, primary-soft on the selection',
          component: Calendar,
          columns: [
            { name: 'default · rest', props: { 'aria-label': 'Date' } },
            { name: 'selected · dipped', props: { 'aria-label': 'Date', defaultValue: DAY } },
            { name: 'unavailable · quiet', props: { 'aria-label': 'Date', isDateUnavailable: (d: CalendarDate) => d.day < 9 } },
            { name: 'disabled · quiet', props: { 'aria-label': 'Date', isDisabled: true } },
            { name: 'read-only · content', props: { 'aria-label': 'Date', defaultValue: DAY, isReadOnly: true } },
          ],
        },
        {
          name: 'Date range picker',
          note: 'Primary-soft span between the endpoints',
          component: RangeCalendar,
          columns: [
            { name: 'empty · content', props: { 'aria-label': 'Stay' } },
            { name: 'complete · content', props: { 'aria-label': 'Stay', defaultValue: SPAN } },
            { name: 'disabled · quiet', props: { 'aria-label': 'Stay', defaultValue: SPAN, isDisabled: true } },
          ],
        },
        {
          name: 'Month picker',
          note: 'Frost panel with Haze cells',
          component: MonthPicker,
          columns: [
            { name: 'at-rest · rest', props: { label: 'Month' } },
            { name: 'selected · dipped', props: { label: 'Month', defaultValue: DAY } },
            { name: 'disabled · quiet', props: { label: 'Month', defaultValue: DAY, isDisabled: true } },
          ],
        },
        {
          name: 'Year picker',
          note: 'Frost panel with Haze cells',
          component: YearPicker,
          columns: [
            { name: 'at-rest · rest', props: { label: 'Year' } },
            { name: 'selected · dipped', props: { label: 'Year', defaultValue: DAY } },
            { name: 'disabled · quiet', props: { label: 'Year', defaultValue: DAY, isDisabled: true } },
          ],
        },
        {
          name: 'Digital clock',
          note: 'Frost panel with the times as Haze cells',
          component: DigitalClock,
          columns: [
            { name: 'at-rest · rest', props: { label: 'Time' } },
            { name: 'selected · dipped', props: { label: 'Time', defaultValue: new Time(9, 30) } },
            { name: 'disabled · quiet', props: { label: 'Time', defaultValue: new Time(9, 30), isDisabled: true } },
          ],
        },
        {
          name: 'Date and time picker',
          note: 'Haze field, Frost panel',
          component: DateTimePicker,
          columns: [
            { name: 'at-rest · rest', props: { label: 'Meeting' } },
            { name: 'focus · focus', props: { label: 'Meeting', state: 'focus' } },
            { name: 'filled · content', props: { label: 'Meeting', defaultValue: new CalendarDateTime(2026, 12, 12, 9, 30) } },
            { name: 'invalid · signal', props: { label: 'Meeting', defaultValue: new CalendarDateTime(2026, 12, 12, 9, 30), isInvalid: true, errorMessage: SIGNAL } },
            { name: 'disabled · quiet', props: { label: 'Meeting', isDisabled: true } },
          ],
        },
        {
          name: 'Date field',
          note: 'The pickers\' fields, closed',
          component: DatePicker,
          columns: [
            { name: 'idle · rest', props: { label: 'Meeting' } },
            { name: 'invalid · signal', props: { label: 'Meeting', isInvalid: true, errorMessage: SIGNAL } },
          ],
        },
        {
          name: 'Date range field',
          component: DateRangePicker,
          columns: [
            { name: 'idle · rest', props: { label: 'Stay' } },
            { name: 'disabled · quiet', props: { label: 'Stay', isDisabled: true } },
          ],
        },
      ]}
    />
  ),
};

/* The open lists and calendars, one at a time: each is a popup on its own plane. */
export const PickerOpen: Story = {
  name: 'Date picker, open',
  render: () => <div className={styles['open']}><DatePicker label="Meeting" /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('button')?.click(); },
};
export const RangePickerOpen: Story = {
  name: 'Date range picker, open',
  render: () => <div className={styles['open']}><DateRangePicker label="Stay" /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('button')?.click(); },
};
export const DateTimePickerOpen: Story = {
  name: 'Date and time picker, open',
  render: () => <div className={styles['open']}><DateTimePicker label="Meeting" defaultValue={new CalendarDateTime(2026, 12, 12, 9, 30)} /></div>,
  play: async ({ canvasElement }) => { canvasElement.querySelector('button')?.click(); },
};

export const SlidersAndDials: Story = {
  render: () => (
    <Board
      rows={[
        { name: 'Slider', component: Slider, columns: [{ name: 'idle · rest', props: { label: 'Volume', defaultValue: 60 } }, { name: 'disabled · quiet', props: { label: 'Volume', defaultValue: 60, isDisabled: true } }] },
        { name: 'Range slider', component: RangeSlider, columns: [{ name: 'idle · rest', props: { label: 'Price', defaultValue: [30, 75] } }, { name: 'collapsed · content', props: { label: 'Price', defaultValue: [50, 50] } }] },
        { name: 'Colour slider', component: ColorSlider, columns: [{ name: 'idle · rest', props: { label: 'Hue', channel: 'hue', defaultValue: 'hsb(216, 100%, 100%)' } }] }, // prismata-allow-literal: a colour a person picked, not a design value
        { name: 'Angle slider', component: AngleSlider, columns: [{ name: 'idle · rest', props: { label: 'Angle', defaultValue: 45, formatValue: (v: number) => `${v}°` } }, { name: 'disabled · quiet', props: { label: 'Angle', defaultValue: 45, isDisabled: true } }] },
        { name: 'Knob', component: Knob, columns: [{ name: 'idle · rest', props: { label: 'Level', defaultValue: 62, minValue: 0, maxValue: 100 } }, { name: 'disabled · quiet', props: { label: 'Level', defaultValue: 62, minValue: 0, maxValue: 100, isDisabled: true } }] },
        { name: 'Colour area', component: ColorArea, columns: [{ name: 'idle · rest', props: { defaultValue: 'hsb(250, 70%, 72%)' } }] },
        { name: 'Colour wheel', component: ColorWheel, columns: [{ name: 'idle · rest', props: { size: 92, defaultValue: 'hsb(250, 70%, 100%)' } }] },
      ]}
    />
  ),
};

/* The library's field well around a native input, which is what a FormField wraps. */
function ShellInput(props: React.InputHTMLAttributes<HTMLInputElement>): React.JSX.Element {
  return <span className="pr-field-shell block"><input {...props} /></span>;
}

const FILES = [{ id: 'a', name: 'report.pdf', size: 482_000 }];

export const FilesAndForms: Story = {
  render: () => (
    <Board
      rows={[
        { name: 'File input', component: FileInput, columns: [{ name: 'idle · rest', props: { label: 'Attachment' } }, { name: 'disabled · quiet', props: { label: 'Attachment', isDisabled: true } }] },
        { name: 'Upload', component: Upload, columns: [{ name: 'idle · rest', props: { label: 'Attachment', files: [] } }, { name: 'selected · content', props: { label: 'Attachment', files: FILES, onRemove: () => {} } }, { name: 'uploading · held', props: { label: 'Attachment', files: [{ id: 'a', name: 'report.pdf', size: 482_000, progress: 0.4 }], onRemove: () => {} } }, { name: 'succeeded · signal', props: { label: 'Attachment', files: [{ id: 'a', name: 'report.pdf', complete: true }], onRemove: () => {} } }, { name: 'error · signal', props: { label: 'Attachment', files: [{ id: 'a', name: 'report.pdf', size: 482_000, error: 'Too large' }], onRemove: () => {} } }] },
        { name: 'Dropzone', component: DropZone, columns: [{ name: 'idle · rest', props: { label: 'Files' } }, { name: 'uploading · held', props: { label: 'Files', isUploading: true, children: 'Uploading 2 files' } }, { name: 'rejected · signal', props: { label: 'Files', errorMessage: 'PDF files only' } }, { name: 'disabled · quiet', props: { label: 'Files', isDisabled: true } }] },
        { name: 'Upload zone', component: UploadZone, columns: [{ name: 'with files · content', props: { label: 'Files', files: FILES, onRemove: () => {} } }] },
        { name: 'Form field', component: FormField, columns: [{ name: 'default · rest', props: { label: 'Company', description: 'As it appears on invoices', children: <ShellInput placeholder="Company name" /> } }, { name: 'required · signal', props: { label: 'Company', isRequired: true, children: <ShellInput placeholder="Company name" /> } }, { name: 'invalid · signal', props: { label: 'Company', errorMessage: 'Already registered', children: <ShellInput defaultValue="Meridian" /> } }, { name: 'disabled · quiet', props: { label: 'Company', isDisabled: true, description: 'As it appears on invoices', children: <ShellInput placeholder="Company name" /> } }] },
        { name: 'Fieldset', component: Fieldset, columns: [{ name: 'default · rest', props: { legend: 'Shipping', panelled: true, children: <ShellInput aria-label="Street" placeholder="Street" /> } }, { name: 'disabled · quiet', props: { legend: 'Shipping', panelled: true, isDisabled: true, children: <ShellInput aria-label="Street" placeholder="Street" /> } }, { name: 'invalid · signal', props: { legend: 'Shipping', panelled: true, children: <><ShellInput aria-label="Street" defaultValue="Rua Augusta" aria-invalid="true" /><HelperText isError>Add a postcode</HelperText></> } }] },
        { name: 'Helper text', component: HelperText, columns: [{ name: 'default · rest', props: { children: 'We’ll never share it' } }, { name: 'error · signal', props: { isError: true, children: 'Enter a valid email' } }] },
      ]}
    />
  ),
};

export const EditorAndMentions: Story = {
  render: () => (
    <div className={styles['open']}>
      <RichTextSurface label="Message" actions={[]} description="The editor's shell wears core's field rim.">
        <p>Ships on Friday after the copy review.</p>
      </RichTextSurface>
      <Mentions isOpen options={PEOPLE} highlightedValue="luis" onSelect={() => undefined}>
        <span />
      </Mentions>
    </div>
  ),
};
