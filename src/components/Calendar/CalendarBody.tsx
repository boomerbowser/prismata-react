'use client';

/* The header and the grid of a calendar, shared by \`Calendar\`, \`RangeCalendar\`,
 * \`DatePicker\` and \`DateRangePicker\`, and the motion the catalogue gives them:
 *
 *   - \`selection\` on the day that becomes selected (by a press, an arrow and
 *     Enter, or a value set from outside), and never on the render that opens
 *     the grid with a day already chosen. A range selects two days, and each
 *     plays as it becomes one of them.
 *   - \`page-in\` on the grid when the month shown changes (the previous and
 *     next buttons, or an arrow key walking off the edge of a month), and never
 *     on the month it opens on.
 *
 * Both read React Aria's own calendar state, so they move on the value React
 * Aria resolved and not on a click.
 */
import { useContext, type ReactNode } from 'react';
import {
  CalendarGrid, CalendarGridHeader, CalendarHeaderCell, CalendarGridBody, CalendarCell,
  CalendarStateContext, RangeCalendarStateContext, Button, Heading,
} from 'react-aria-components';
import type { CalendarDate } from '@internationalized/date';
import { Glyph } from '../../icons/Glyph.js';
import { cx } from '../../styles/cx.js';
import { useChangeMotion, entered } from '../../motion/useChangeMotion.js';
import styles from './Calendar.module.scss';

const Chevron = ({ back }: { back: boolean }): ReactNode => <Glyph name={back ? 'chevron-left' : 'chevron-right'} />;

/* A calendar on a page turns its months with core's quiet round button (build.js
   calendarCell). In a picker the panel is small and they are bare. */
function Turn({ slot, standing }: { slot: 'previous' | 'next'; standing: boolean }): ReactNode {
  const chevron = <Chevron back={slot === 'previous'} />;
  return standing
    ? <Button slot={slot} className={cx('pr-button icon-only quiet', styles['turn'])}><span className="pr-button-face">{chevron}</span></Button>
    : <Button slot={slot} className={cx(styles['navButton'], 'pr-bare')}>{chevron}</Button>;
}

/**
 * The header and the grid, without a surface of its own.
 *
 * Exported for `DatePicker`, which opens it inside a popover that already
 * carries the material. A Frost panel inside a Frost popover would be two panes
 * of the same glass, and neither would read as the panel.
 */
export function CalendarBody({ standing = false }: {
  /** On a page of its own: one reading fill under every day, where a picker's days each have theirs. */
  standing?: boolean;
} = {}): ReactNode {
  return (
    <>
      {/* A `div`, not a `header`. A bare `header` is a `banner` landmark, and a
          banner inside the calendar's own `application` role is an axe
          violation when the grid stands on its own. Inside a picker's dialog
          the element is scoped away. The month heading is a heading, and the
          row around it is layout. */}
      <div className={cx(styles['header'])}>
        {/* Named by React Aria from the calendar itself, so a range calendar
            showing two months does not have two buttons called "Previous". */}
        <Turn slot="previous" standing={standing} />
        <Heading className={cx(styles['heading'])} />
        <Turn slot="next" standing={standing} />
      </div>
      <div className={standing ? cx('pr-haze', styles['fill']) : undefined}>
      <MonthGrid>
        <CalendarGridHeader>
          {(day) => <CalendarHeaderCell className={cx(styles['weekday'])}>{day}</CalendarHeaderCell>}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => <Day date={date} standing={standing} />}
        </CalendarGridBody>
      </MonthGrid>
      </div>
    </>
  );
}

/* One of the two, whichever calendar this body is inside. Both are read on every
   render, so the hooks run in the same order either way. */
function useCalendarState() {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  return single ?? range;
}

function MonthGrid({ children }: { children: React.ReactElement[] }): React.JSX.Element {
  const state = useCalendarState();
  const month = state ? state.visibleRange.start.toString() : '';
  const scope = useChangeMotion(month, () => 'page-in');
  /* A range calendar draws its selection as one bar, so its cells square off
     where they meet. A single date is a circle. */
  const isRange = useContext(RangeCalendarStateContext) !== null;
  return <CalendarGrid ref={scope as never} className={cx(styles['grid'], isRange && styles['range'])}>{children}</CalendarGrid>;
}

function Day({ date, standing }: { date: CalendarDate; standing: boolean }): React.JSX.Element {
  const state = useCalendarState();
  const scope = useChangeMotion(state?.isSelected(date) ?? false, entered('selection'));
  return <CalendarCell ref={scope as never} date={date} className={cx(standing ? undefined : 'pr-haze', styles['cell'])} />;
}

