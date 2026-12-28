'use client';

/* The date and time family: DateInput, TimeInput, DatePicker, DateRangePicker,
 * DateTimePicker, MonthPicker, YearPicker and DigitalClock.
 *
 * A date field is a row of segments, each its own spin button, and not a text
 * field with a pattern. Segments let a person enter a date by keyboard in any
 * locale without knowing the order, and make the field announce "day, 14"
 * instead of reading a formatted string back. A masked-text date field assumes
 * an order, fights the caret, and is unreadable to a screen reader.
 *
 * All of the arithmetic is `@internationalized/date`, which is why these
 * components are thin. Dates are the single largest source of wrong answers in
 * application code (time zones, calendar systems, the 25-hour day), so the
 * design system does no date maths of its own.
 *
 * A placeholder segment shows "dd", not a plausible number. `01` is an answer
 * nobody gave, and a form that submits it has invented data.
 *
 * Month and year pickers are the same field with fewer segments. They exist
 * separately because the catalogue lists them separately: "when is this bill
 * due" and "which year were you born" are different questions and need
 * different affordances.
 */
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CalendarDate, Time } from '@internationalized/date';
import {
  DateField, DateInput as AriaDateInput, DateSegment, DateFieldStateContext,
  TimeField,
  DatePicker as AriaDatePicker, DateRangePicker as AriaDateRangePicker,
  Calendar, RangeCalendar,
  Label, Button,  Dialog, Text, useLocale, ListBox, ListBoxItem, DatePickerStateContext, type DateSegmentProps, type DateValue,
} from 'react-aria-components';
import { CalendarBody } from '../Calendar/CalendarBody.js';
import { Glyph } from '../../icons/Glyph.js';
import type { PrismataStateFamily } from '../../theme/state.js';
import { cx } from '../../styles/cx.js';
import { ArrivingPopover } from '../../overlays/ArrivingPopover.js';
import { declaredInvalid } from '../FormField/useInvalidMotion.js';
import { FieldGroupShell } from '../FormField/FieldShell.js';
import { ErrorMessage } from '../FormField/Message.js';
import { CellPicker, type PickerCell } from './CellPicker.js';
import { DrawnScroll } from '../ScrollArea/DrawnScroll.js';
import { OptionContent, optionClass } from '../FormField/OptionRow.js';
import styles from './DatePicker.module.scss';


interface FieldExtras {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  /* Without this a date cannot be part of a form: it is not submitted, and a
     `Form` distributing a server's errors has no name to match it against. */
  name?: string;
  isRequired?: boolean;
  className?: string;
  /** Draws a state family on purpose, where no DOM state says it (R4-2). */
  state?: PrismataStateFamily;
}

const DATE_PARTS = ['era', 'year', 'month', 'day', 'weekday'];
const TIME_PARTS = ['dayPeriod', 'hour', 'minute', 'second', 'timeZoneName'];

/** The one place a date and a time may go onto two lines: after what the locale writes between
 *  them. -1 where the field holds only one of the two. */
export function lineBreakAfter(parts: readonly { type: string; text: string }[]): number {
  const side = (type: string): string => (DATE_PARTS.includes(type) ? 'date' : TIME_PARTS.includes(type) ? 'time' : '');
  let last = -1;
  for (const [index, part] of parts.entries()) {
    const at = side(part.type);
    if (!at) continue;
    /* The first part of the other side. What is between is one literal, or a mark of direction
       beside it that draws nothing and belongs with the part it opens. */
    if (last >= 0 && at !== side(parts[last]!.type)) return Math.min(last + 1, index - 1);
    last = index;
  }
  return -1;
}

/* A date and a time are each held together in a box, and the two boxes may wrap. React Aria
   asks for one part at a time, so the first of each side draws the whole of it. A break that
   may only happen in one place is not something text can say: Firefox takes none inside a line
   that does not wrap. */
function Segment({ segment }: Pick<DateSegmentProps, 'segment'>): React.JSX.Element | null {
  const parts = useContext(DateFieldStateContext)?.segments ?? [];
  const one = (part: DateSegmentProps['segment'], key?: number): React.JSX.Element =>
    <DateSegment key={key} segment={part} className={cx(styles['segment'])} />;
  const end = lineBreakAfter(parts);
  if (end < 0) return one(segment);
  const index = parts.indexOf(segment);
  if (index !== 0 && index !== end + 1) return null;
  const side = index === 0 ? parts.slice(0, end + 1) : parts.slice(end + 1);
  return <span className={styles['side']}>{side.map((part, at) => one(part, at))}</span>;
}

const segments = (
  <AriaDateInput className={cx(styles['segments'])}>
    {(segment) => <Segment segment={segment} />}
  </AriaDateInput>
);

export interface DateInputProps extends FieldExtras {
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onChange?: (value: DateValue | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  granularity?: 'day' | 'hour' | 'minute' | 'second';
  isDisabled?: boolean;
  isInvalid?: boolean;
}

/** A date typed in segments, with no calendar. For a date somebody already knows. */
export function DateInput({
  label, description, errorMessage, className, state, ...props
}: DateInputProps): React.JSX.Element {
  return (
    <DateField {...props} {...declaredInvalid(props.isInvalid, errorMessage)} className={cx(styles['field'], className)}>
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The validity React Aria resolved, not the one the caller declared, so a
          server's rejection moves the field exactly as a local rule would. */}
      <FieldGroupShell isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>
        {segments}
        {/* The board's date field carries the calendar glyph in its well. Here it is a mark, not a control: a picker is the one that opens. */}
        <span aria-hidden="true" className={cx(styles['trigger'], styles['mark'])}><Glyph name="calendar" /></span>
      </FieldGroupShell>
      {description ? <Text slot="description" className={cx(styles['description'])}>{description}</Text> : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      </>
      )}
    </DateField>
  );
}

export interface TimeInputProps extends FieldExtras {
  granularity?: 'hour' | 'minute' | 'second';
  hourCycle?: 12 | 24;
  isDisabled?: boolean;
  isInvalid?: boolean;
}

/** A time in segments. The hour cycle follows the locale unless a product says. */
export function TimeInput({
  label, description, errorMessage, className, state, ...props
}: TimeInputProps): React.JSX.Element {
  return (
    <TimeField
      {...props}
      {...declaredInvalid(props.isInvalid, errorMessage)}
      className={cx(styles['field'], className)}
    >
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The validity React Aria resolved, so the field marks itself and moves
          whatever the source of the error. */}
      <FieldGroupShell isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>{segments}</FieldGroupShell>
      {description ? <Text slot="description" className={cx(styles['description'])}>{description}</Text> : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      </>
      )}
    </TimeField>
  );
}


/* The times a date and time picker offers beside its calendar: a list of rows,
   the chosen one checked, as a select's list is. */
function TimeList(): React.JSX.Element {
  const state = useContext(DatePickerStateContext);
  const { locale } = useLocale();
  const shown = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' });
  const times = Array.from({ length: 48 }, (_, i) => new Time(Math.floor(i / 2), (i % 2) * 30));
  const key = (t: Time): string => `${pad(t.hour)}:${pad(t.minute)}`;
  const current = state?.timeValue ?? null;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { list.current?.querySelector<HTMLElement>('[data-selected]')?.scrollIntoView({ block: 'nearest' }); }, []);
  return (
    <DrawnScroll maxBlockSize="200px" /* prismata-allow-literal: the time list shows four rows */>
      {(viewport) => (
        <ListBox
          ref={list}
          aria-label="Time"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={current ? [key(new Time(current.hour, current.minute))] : []}
          onSelectionChange={(keys) => {
            const [picked] = [...keys] as string[];
            if (!picked) return;
            const [h, m] = picked.split(':').map(Number) as [number, number];
            state?.setTimeValue(new Time(h, m));
          }}
          className={cx(viewport.className, styles['times'])}
        >
          {times.map((t) => (
            <ListBoxItem
              key={key(t)}
              id={key(t)}
              textValue={shown.format(new Date(2000, 0, 1, t.hour, t.minute))}
              className={(rowState) => optionClass(styles['time'], rowState)}
            >
              {({ isSelected }) => (
                <OptionContent isSelected={isSelected} checkClassName={styles['timeCheck']}>
                  {shown.format(new Date(2000, 0, 1, t.hour, t.minute))}
                </OptionContent>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      )}
    </DrawnScroll>
  );
}

export interface DatePickerProps extends DateInputProps {
  /** Reject dates the product cannot accept, such as a booked day or a weekend. */
  isDateUnavailable?: (date: DateValue) => boolean;
}

/** A segmented field with a calendar beside it. Both routes reach the same value. */
export function DatePicker({
  label, description, errorMessage, className, state, isDateUnavailable, withTimes = false, ...props
}: DatePickerProps & { withTimes?: boolean }): React.JSX.Element {
  return (
    <AriaDatePicker {...props} {...declaredInvalid(props.isInvalid, errorMessage)} className={cx(styles['field'], className)}>
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The validity React Aria resolved, not the one the caller declared, so a
          server's rejection moves the field exactly as a local rule would. */}
      <FieldGroupShell bends={withTimes} isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>
        {segments}
        <Button className={cx(styles['trigger'], 'pr-bare')}><Glyph name="calendar" /></Button>
      </FieldGroupShell>
      {description ? <Text slot="description" className={cx(styles['description'])}>{description}</Text> : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      <ArrivingPopover recipe="menu-in" exit="menu-out" className={cx(styles['popover'], 'pr-frost', 'pr-scroll-frost')}>
        <Dialog>
          <Calendar className={cx('pr-resin', styles['band'])} {...(isDateUnavailable ? { isDateUnavailable } : {})}>
            <CalendarBody />
          </Calendar>
          {withTimes ? <TimeList /> : null}
        </Dialog>
      </ArrivingPopover>
      </>
      )}
    </AriaDatePicker>
  );
}

export interface DateRangePickerProps extends Omit<FieldExtras, 'name'> {
  /**
   * A range is two values, so it takes two names. React Aria submits and
   * matches each end separately, and a single `name` reaches neither.
   * `FieldExtras`' `name` is omitted here so that it cannot be passed and
   * ignored.
   */
  startName?: string;
  endName?: string;
  value?: { start: DateValue; end: DateValue } | null;
  defaultValue?: { start: DateValue; end: DateValue } | null;
  onChange?: (value: { start: DateValue; end: DateValue } | null) => void;
  minValue?: DateValue;
  maxValue?: DateValue;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isDateUnavailable?: (date: DateValue) => boolean;
}

/** Two dates bounding a span. Each end is its own set of segments and its own name. */
export function DateRangePicker({
  label, description, errorMessage, className, state, isDateUnavailable, ...props
}: DateRangePickerProps): React.JSX.Element {
  return (
    <AriaDateRangePicker {...props} {...declaredInvalid(props.isInvalid, errorMessage)} className={cx(styles['field'], className)}>
      {({ isInvalid }) => (
      <>
      <Label className={cx(styles['label'])}>{label}</Label>
      {/* The validity React Aria resolved, not the one the caller declared, so a
          server's rejection moves the field exactly as a local rule would. */}
      <FieldGroupShell isInvalid={isInvalid} {...(state ? { state } : {})} className={cx(styles['shell'], 'pr-field-shell block')}>
        <AriaDateInput slot="start" className={cx(styles['segments'])}>
          {(segment) => <DateSegment segment={segment} className={cx(styles['segment'])} />}
        </AriaDateInput>
        <span aria-hidden="true">–</span>
        <AriaDateInput slot="end" className={cx(styles['segments'])}>
          {(segment) => <DateSegment segment={segment} className={cx(styles['segment'])} />}
        </AriaDateInput>
        <Button className={cx(styles['trigger'], 'pr-bare')}><Glyph name="calendar" /></Button>
      </FieldGroupShell>
      {description ? <Text slot="description" className={cx(styles['description'])}>{description}</Text> : null}
      <ErrorMessage>{errorMessage}</ErrorMessage>
      <ArrivingPopover recipe="menu-in" exit="menu-out" className={cx(styles['popover'], 'pr-frost', 'pr-scroll-frost')}>
        <Dialog>
          <RangeCalendar className={cx('pr-resin', styles['band'])} {...(isDateUnavailable ? { isDateUnavailable } : {})}>
            <CalendarBody />
          </RangeCalendar>
        </Dialog>
      </ArrivingPopover>
      </>
      )}
    </AriaDateRangePicker>
  );
}

export type DateTimePickerProps = DatePickerProps;

/** A date and a time in one field. Granularity is what makes it one component. */
export function DateTimePicker({ granularity = 'minute', ...props }: DateTimePickerProps): React.JSX.Element {
  return <DatePicker {...props} granularity={granularity} withTimes />;
}

export type MonthPickerProps = Omit<DateInputProps, 'granularity'>;

/* A value held here when the caller does not control it. */
function useHeld<T>(controlled: T | undefined, initial: T): [T, (next: T) => void] {
  const [held, setHeld] = useState<T>(initial);
  return [controlled !== undefined ? controlled : held, setHeld];
}

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * A month and a year, as the board draws it: a Frost panel with the year at the
 * head and the twelve months as Haze cells. "Which month does this bill cover"
 * is a different question from "which day", and a calendar would invite a wrong
 * answer. The value is the first of the month.
 */
export function MonthPicker({
  value, defaultValue, onChange, minValue, maxValue, isDisabled, isInvalid, ...rest
}: MonthPickerProps): React.JSX.Element {
  const { locale } = useLocale();
  const [current, setCurrent] = useHeld<DateValue | null>(value, defaultValue ?? null);
  const [year, setYear] = useState(current?.year ?? new Date().getFullYear());
  const names = new Intl.DateTimeFormat(locale, { month: 'short' });
  const cells = Array.from({ length: 12 }, (_, i): PickerCell => {
    const first = new CalendarDate(year, i + 1, 1);
    const last = first.add({ months: 1 }).subtract({ days: 1 });
    const out = (minValue !== undefined && last.compare(minValue) < 0) || (maxValue !== undefined && first.compare(maxValue) > 0);
    return { key: String(i + 1), label: names.format(new Date(year, i, 1)), isDisabled: out };
  });
  return (
    <CellPicker
      {...rest}
      {...(isDisabled ? { isDisabled } : {})}
      {...(isInvalid ? { isInvalid } : {})}
      heading={String(year)}
      previousLabel="Previous year"
      nextLabel="Next year"
      onPrevious={() => setYear(year - 1)}
      onNext={() => setYear(year + 1)}
      cells={cells}
      selectedKey={current && current.year === year ? String(current.month) : null}
      onSelect={(key) => {
        const next = new CalendarDate(year, Number(key), 1);
        setCurrent(next);
        onChange?.(next);
      }}
    />
  );
}

export type YearPickerProps = MonthPickerProps;

/** A year alone, twelve to a page. For a birth year, an expiry, an archive. The value is the first of January. */
export function YearPicker({
  value, defaultValue, onChange, minValue, maxValue, isDisabled, isInvalid, ...rest
}: YearPickerProps): React.JSX.Element {
  const [current, setCurrent] = useHeld<DateValue | null>(value, defaultValue ?? null);
  const base = current?.year ?? new Date().getFullYear();
  const [start, setStart] = useState(base - (base % 12));
  const cells = Array.from({ length: 12 }, (_, i): PickerCell => {
    const y = start + i;
    const out = (minValue !== undefined && y < minValue.year) || (maxValue !== undefined && y > maxValue.year);
    return { key: String(y), label: String(y), isDisabled: out };
  });
  return (
    <CellPicker
      {...rest}
      {...(isDisabled ? { isDisabled } : {})}
      {...(isInvalid ? { isInvalid } : {})}
      wide
      heading={`${start}\u2013${start + 11}`}
      previousLabel="Previous years"
      nextLabel="Next years"
      onPrevious={() => setStart(start - 12)}
      onNext={() => setStart(start + 12)}
      cells={cells}
      selectedKey={current ? String(current.year) : null}
      onSelect={(key) => {
        const next = new CalendarDate(Number(key), 1, 1);
        setCurrent(next);
        onChange?.(next);
      }}
    />
  );
}

export interface DigitalClockProps extends TimeInputProps {
  value?: Time | null;
  defaultValue?: Time | null;
  onChange?: (value: Time) => void;
  /** Minutes between the times offered. */
  minuteStep?: 5 | 10 | 15 | 20 | 30 | 60;
}

/** A time, as a list of Haze cells to the minute step, with a drawn scrollbar past a few rows. */
export function DigitalClock({
  value, defaultValue, onChange, minuteStep = 30, hourCycle = 24, isDisabled, isInvalid,
  granularity: _granularity, label, description, errorMessage, name, isRequired, className, state,
}: DigitalClockProps): React.JSX.Element {
  const { locale } = useLocale();
  const [current, setCurrent] = useHeld<Time | null>(value, defaultValue ?? null);
  const shown = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hour12: hourCycle === 12 });
  const cells: PickerCell[] = [];
  for (let m = 0; m < 24 * 60; m += minuteStep) {
    const at = new Time(Math.floor(m / 60), m % 60);
    cells.push({ key: `${pad(at.hour)}:${pad(at.minute)}`, label: hourCycle === 12 ? shown.format(new Date(2000, 0, 1, at.hour, at.minute)) : `${pad(at.hour)}:${pad(at.minute)}` });
  }
  return (
    <CellPicker
      label={label}
      {...(description ? { description } : {})}
      {...(errorMessage ? { errorMessage } : {})}
      {...(name ? { name } : {})}
      {...(isRequired ? { isRequired } : {})}
      {...(isDisabled ? { isDisabled } : {})}
      {...(isInvalid ? { isInvalid } : {})}
      {...(className ? { className } : {})}
      {...(state ? { state } : {})}
      wide
      heading="Time"
      maxBlockSize="240px" // prismata-allow-literal: the clock list shows four rows (build.js cellsCell)
      cells={cells}
      selectedKey={current ? `${pad(current.hour)}:${pad(current.minute)}` : null}
      onSelect={(key) => {
        const [h, m] = key.split(':').map(Number) as [number, number];
        const next = new Time(h, m);
        setCurrent(next);
        onChange?.(next);
      }}
    />
  );
}
