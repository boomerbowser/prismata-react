'use client';

/* Tabs.
 *
 * React Aria owns `role="tablist"` / `tab` / `tabpanel`, the roving tab stop,
 * arrow keys with Home and End, the `aria-controls` and `aria-labelledby` pair
 * between a tab and its panel, and the automatic-versus-manual activation
 * distinction. Prismata owns the material and the one semantic rule.
 *
 * Selection is weight and a dip under the selected tint, as Prismata's dock draws
 * a selected control, so it never rests on colour alone. The panel is Frost. The strip is Prismata's `.pr-dock`, shared with the segmented control
 * through `styles/_strip.scss`. The material is the same and the semantics differ.
 * A segmented control picks a value and announces as a radio group; a tab list
 * picks a view and promises a panel will change. The catalogue rules out
 * borrowing one for the other by name: "never `aria-selected` outside a
 * tablist".
 *
 * The panel plays `tab-in` on arrival. That is movement somebody started by
 * pressing the tab, which is the only kind Prismata has. Nothing moves at rest.
 */
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import {
  Tabs as AriaTabs,
  TabList,
  Tab,
  TabPanel as AriaTabPanel,
  type TabsProps as AriaTabsProps,
  type Key,
} from 'react-aria-components';
import { reachable, useGuardedKey } from '../../utils/reachable.js';
import { cx } from '../../styles/cx.js';
import { useMotion } from '../../motion/useMotion.js';
import { useScrolledStrip } from '../../motion/useScrolledStrip.js';
import { useTravelMotion } from '../../motion/useTravelMotion.js';
import { prismataStateProps, type PrismataStateFamily } from '../../theme/state.js';
import styles from './Tabs.module.scss';

export interface TabItem {
  /** Identifies the tab and its panel. Stable across renders. */
  id: string;
  label: ReactNode;
  content: ReactNode;
  isDisabled?: boolean;
  /** A state family to draw on this one, as `data-prismata-state` (R4-2). */
  state?: PrismataStateFamily;
}

export interface TabsProps extends Omit<AriaTabsProps, 'className' | 'style' | 'children'> {
  /** The tabs, in reading order. */
  items: readonly TabItem[];
  /**
   * Names the tab list. Several tablists on one page are indistinguishable to a
   * screen reader without it, so it is required rather than optional.
   */
  label: ReactNode;
  /**
   * Show the label above the strip. It then names the list by reference rather
   * than by `aria-label`, so the visible text and the announced name cannot
   * drift apart. A rich label also works, which an `aria-label` cannot carry.
   */
  labelVisible?: boolean;
  className?: string;
}

export function Tabs({
  items, label, labelVisible = false, className, selectedKey, defaultSelectedKey, onSelectionChange, ...props
}: TabsProps): React.JSX.Element {
  /* A tab opens as it takes focus, and a disabled one takes focus and doesn't open. */
  const [shown, show] = useGuardedKey({
    value: selectedKey,
    initial: defaultSelectedKey ?? items.find((item) => !item.isDisabled)?.id,
    onChange: (next) => { if (next !== null) onSelectionChange?.(next); },
    items,
  }, () => false);
  const labelId = useId();
  /* Only a string can become an `aria-label`. A hidden rich label would be
     dropped silently and leave the list unnamed, so it is shown instead. */
  const nameable = typeof label === 'string' ? label : undefined;
  const visible = labelVisible || nameable === undefined;
  /* Whether a panel has been shown yet. The first came with the page; any after it
     was chosen. */
  const live = useRef(false);
  /* The selected tab's fill is Prismata's pill, which travels to the tab a
     person chooses (D-37). The hook puts it in the list itself, `aria-hidden`,
     outside React Aria's collection. */
  const { planeRef, plane } = useTravelMotion('selection-travel', '[role=tab][aria-selected=true]');
  useScrolledStrip(plane, '[role=tab][aria-selected=true]');

  return (
    <AriaTabs {...props} {...(shown === null ? {} : { selectedKey: shown })} onSelectionChange={show} className={cx(styles['tabs'], className)}>
      {visible ? <span id={labelId} className={cx(styles['label'])}>{label}</span> : null}
      <TabList
        ref={planeRef as never}
        className={cx(styles['strip'], 'pr-dock')}
        items={items}
        {...(visible ? { 'aria-labelledby': labelId } : { 'aria-label': nameable })}
      >
        {(item: TabItem) => (
          <Tab
            id={item.id}
            className={cx(styles['tab'])}
            {...prismataStateProps(item.state)}
            {...reachable(item.isDisabled)}
          >
            {item.label}
          </Tab>
        )}
      </TabList>
      {items.map((item) => (
        <TabPanel key={item.id} id={item.id} live={live}>{item.content}</TabPanel>
      ))}
    </AriaTabs>
  );
}

/** One panel, playing `tab-in` when it becomes the shown one. */
function TabPanel({ id, live, children }: { id: Key; live: RefObject<boolean>; children: ReactNode }): React.JSX.Element {
  const [scope, play] = useMotion();
  return (
    <AriaTabPanel id={id} ref={scope as never} className={cx('pr-frost', styles['panel'])}>
      <PanelArrival live={live} play={play} />
      {children}
    </AriaTabPanel>
  );
}

/* Inside the panel, because React Aria mounts a panel's contents only while it is
   the shown one: this mounting is the arrival. The component around the panel is
   mounted throughout, and an effect there ran once, on load, and never on a switch.
   Nothing plays for the panel the page loads with. */
function PanelArrival({ live, play }: { live: RefObject<boolean>; play: (name: string) => Promise<void> }): null {
  const played = useRef(false);
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    if (live.current) void play('tab-in');
    live.current = true;
  }, [live, play]);
  return null;
}
