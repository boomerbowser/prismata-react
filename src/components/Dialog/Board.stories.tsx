import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type ReactNode } from 'react';
import { Dialog } from './Dialog.js';
import { Drawer } from '../Drawer/Drawer.js';
import { Menu, MenuItem, MenuTrigger, Submenu } from '../Menu/Menu.js';
import { Popover, PopoverTrigger } from '../Popover/Popover.js';
import { HoverCard } from '../HoverCard/HoverCard.js';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip.js';
import { Scrim } from '../Scrim/Scrim.js';
import { FloatingWindow } from '../FloatingWindow/FloatingWindow.js';
import { CommandPalette } from '../CommandPalette/CommandPalette.js';
import { Button } from '../Button/Button.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Anchor } from '../Anchor/Anchor.js';
import { Glyph } from '../../icons/Glyph.js';

const meta = {
  title: 'Overlays/Board',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Every overlay in the states `05 Navigation, overlays and feedback` draws, in the board\'s order, '
          + 'with the command palette and the submenu from navigation beside them. Beside the board it shows a '
          + 'missing or misplaced part at a glance. Each overlay is opened and held for display: the surfaces '
          + 'that portal to `body` are confined to their scene instead, and a movement is drawn settled.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/* The scene an overlay acts on (build.js sceneBox): its own Plastic, a Resin
   card holding Haze, a button. It is a transformed, clipped box, so a modal's
   `position: fixed` layer and its portal fill the scene, not the page. */
const SCENE: React.CSSProperties = {
  position: 'relative', inlineSize: 320, blockSize: 248, overflow: 'hidden', transform: 'translate(0)',
  borderRadius: 'var(--pr-radius)',
};
function Scene({ open = true, anchor, tall, wide, children }: { open?: boolean; tall?: boolean; wide?: boolean; anchor?: React.RefObject<HTMLSpanElement | null>; children?: (host: HTMLElement) => ReactNode }): React.JSX.Element {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <div className="pr-plastic board-scene" style={{ ...SCENE, ...(tall ? { blockSize: 330 } : {}), ...(wide ? { inlineSize: 480 } : {}) }} inert>
      <style>{'.board-scene [class*="scrim"]{padding-block-start:24px;padding-inline:16px}.board-scene .board-drawer{inline-size:176px!important}'}</style>{/* prismata-allow-literal: a specimen scene, not the library */}
      {anchor ? <span ref={anchor} style={{ position: 'absolute', insetInlineStart: 150, insetBlockStart: 90, inlineSize: 1, blockSize: 1 }} /> : null}
      <div className="pr-resin panel" style={{ position: 'absolute', insetInline: 12, insetBlockStart: 12, blockSize: 112, paddingBlock: 0, borderRadius: 'var(--pr-radius)' }}>
        <div className="pr-haze" style={{ position: 'absolute', inset: 16, paddingBlock: 14, paddingInline: 24 }}>
          <strong style={{ display: 'block' }}>Quarterly report</strong>
          <span style={{ fontSize: 'var(--pr-text-caption-size)', color: 'var(--pr-muted)' }}>Revenue grew across every region.</span>
        </div>
      </div>
      <Button variant="primary" style={{ position: 'absolute', insetInlineStart: 12, insetBlockStart: 140 }}>Publish</Button>
      <div ref={setHost} style={{ position: 'absolute', inset: 0 }} />
      {open && host ? children?.(host) : null}
    </div>
  );
}

const noop = (): void => undefined;
const caption: React.CSSProperties = { fontSize: 'var(--pr-text-caption-size)', color: 'var(--pr-muted)' };

function Cell({ label, children, note, height }: { label: string; children: ReactNode; note?: string; height?: number }): React.JSX.Element {
  return (
    <div style={{ display: 'grid', gap: 8, alignContent: 'start', justifyItems: 'start', minBlockSize: height, inlineSize: 330 }}>
      <span style={caption}>{label}</span>
      {children}
      {note ? <span style={{ ...caption, maxInlineSize: 300 }}>{note}</span> : null}
    </div>
  );
}
function Row({ name, children }: { name: string; children: ReactNode }): React.JSX.Element {
  return (
    <section style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', marginBlockEnd: 48 }}>
      <h3 style={{ margin: 0, inlineSize: 120, fontSize: 'var(--pr-text-caption-size)', fontWeight: 700 }}>{name}</h3>
      {children}
    </section>
  );
}

/* A menu, a popover or a hover card opens on whichever side has room in the window the story
   is scrolled in, so each cell keeps room for it on both sides and no state covers its
   neighbour. */
const Room = ({ above, below, children }: { above: number; below: number; children: ReactNode }): React.JSX.Element => (
  <div style={{ paddingBlock: `${above}px ${below}px` }}>{children}</div>
);

const settles = 'Settles to this form';
const leaves = 'Leaves from this form';

const DialogCell = ({ note }: { note?: string }): React.JSX.Element => (
  <Scene>{(host) => (
    <Dialog isOpen onOpenChange={noop} title="Publish this report?" UNSTABLE_portalContainer={host}
      actions={<><Button>Cancel</Button><Button variant="primary">Publish</Button></>}
      {...(note ? {} : {})}>
      Everyone in Atlas will see it.
    </Dialog>
  )}</Scene>
);

const DrawerCell = (): React.JSX.Element => (
  <Scene>{(host) => (
    <Drawer className="board-drawer" isOpen onOpenChange={noop} title="Filters" isDismissable={false} UNSTABLE_portalContainer={host} closes="the filters">
      <div style={{ display: 'grid', gap: 16, fontWeight: 600 }}><span>Status</span><span>Owner</span><span>Date</span></div>
    </Drawer>
  )}</Scene>
);

const actionsMenu = (open: boolean, items: { highlight?: boolean; disabled?: boolean; checked?: boolean } = {}): React.JSX.Element => (
  <MenuTrigger isOpen={open} onOpenChange={noop}>
    <Button>Actions</Button>
    <Menu label="Actions">
      <MenuItem id="rename" {...(items.checked ? { isChecked: true } : {})}>Rename</MenuItem>
      <MenuItem id="duplicate" {...(items.highlight ? { state: 'convex' as const } : {})} {...(items.checked ? { isChecked: false } : {})}>Duplicate</MenuItem>
      <MenuItem id="archive" isDisabled={items.disabled === true} {...(items.checked ? { isChecked: false } : {})}>Archive</MenuItem>
    </Menu>
  </MenuTrigger>
);

function PopoverCell({ open, flipped }: { open: boolean; flipped?: boolean }): React.JSX.Element {
  return (
    <PopoverTrigger isOpen={open} onOpenChange={noop}>
      <Button>Share</Button>
      <Popover label="Share this report" placement={flipped ? 'top' : 'bottom'} {...(flipped ? {} : {})}>
        <strong style={{ display: 'block' }}>Share this report</strong>
        <span style={caption}>Anyone with the link can view.</span>
      </Popover>
    </PopoverTrigger>
  );
}

function ContextCell({ open }: { open: boolean }): React.JSX.Element {
  const anchor = useRef<HTMLSpanElement | null>(null);
  const [ready, setReady] = useState(false);
  return (
    <div ref={() => setReady(true)}>
      <Scene open={false} anchor={anchor} />
      {open && ready ? (
        <MenuTrigger isOpen onOpenChange={noop}>
          <span hidden />
          <Menu label="Context" triggerRef={anchor}>
            <MenuItem id="open">Open</MenuItem><MenuItem id="copy">Copy link</MenuItem><MenuItem id="rename">Rename</MenuItem>
          </Menu>
        </MenuTrigger>
      ) : null}
    </div>
  );
}

function Tip({ visible }: { visible: boolean }): React.JSX.Element {
  return (
    <div style={{ paddingBlockStart: 52 }}>
      <TooltipTrigger isOpen={visible}>
        <IconButton label="About this setting" icon={<Glyph name="info" />} />
        <Tooltip placement="top">More about this setting</Tooltip>
      </TooltipTrigger>
    </div>
  );
}

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div>
      <Row name="Dialog">
        <Cell label="closed · rest"><Scene open={false} /></Cell>
        <Cell label="opening · content" note={`${settles} · core gives this movement no recipe`}><DialogCell /></Cell>
        <Cell label="open · rest"><DialogCell /></Cell>
        <Cell label="closing · content" note={`${leaves} · core gives this movement no recipe`}><DialogCell /></Cell>
      </Row>
      <Row name="Drawer">
        <Cell label="closed · rest"><Scene open={false} /></Cell>
        <Cell label="open · rest"><DrawerCell /></Cell>
        <Cell label="dragging · content" note="Follows the finger; lets go to open or closed. Not drawn: the drawer has no drag yet."><span /></Cell>
      </Row>
      <Row name="Menu">
        <Cell label="closed · rest"><Room above={190} below={190}>{actionsMenu(false)}</Room></Cell>
        <Cell label="open · rest"><Room above={190} below={190}>{actionsMenu(true)}</Room></Cell>
        <Cell label="highlighted · convex"><Room above={190} below={190}>{actionsMenu(true, { highlight: true })}</Room></Cell>
        <Cell label="disabled-item · quiet"><Room above={190} below={190}>{actionsMenu(true, { disabled: true })}</Room></Cell>
        <Cell label="checked-item · content"><Room above={190} below={190}>{actionsMenu(true, { checked: true })}</Room></Cell>
      </Row>
      <Row name="Context menu">
        <Cell label="closed · rest"><Room above={100} below={0}><Scene open={false} /></Room></Cell>
        <Cell label="open · rest"><Room above={100} below={0}><ContextCell open /></Room></Cell>
      </Row>
      <Row name="Popover">
        <Cell label="closed · rest"><Room above={130} below={130}><PopoverCell open={false} /></Room></Cell>
        <Cell label="open · rest"><Room above={130} below={130}><PopoverCell open /></Room></Cell>
        <Cell label="repositioned · content" note="Flipped to stay in view"><Room above={130} below={130}><PopoverCell open flipped /></Room></Cell>
      </Row>
      <Row name="Hover card">
        <Cell label="closed · rest"><Room above={150} below={150}><Anchor href="#">Meridian Digital</Anchor></Room></Cell>
        <Cell label="opening · content"  note={settles}><Room above={150} below={150}><HoverCard isOpen trigger={<Anchor href="#">Meridian Digital</Anchor>} label="Meridian Digital"><span aria-hidden style={{ display: 'inline-block', inlineSize: 28, blockSize: 28, borderRadius: '50%', background: 'var(--pr-primary-soft)', marginInlineEnd: 12, verticalAlign: 'middle' }} /><strong>Meridian Digital</strong><br /><span style={caption}>Design studio · 12 members</span></HoverCard></Room></Cell>
        <Cell label="open · rest" ><Room above={150} below={150}><HoverCard isOpen trigger={<Anchor href="#">Meridian Digital</Anchor>} label="Meridian Digital"><span aria-hidden style={{ display: 'inline-block', inlineSize: 28, blockSize: 28, borderRadius: '50%', background: 'var(--pr-primary-soft)', marginInlineEnd: 12, verticalAlign: 'middle' }} /><strong>Meridian Digital</strong><br /><span style={caption}>Design studio · 12 members</span></HoverCard></Room></Cell>
        <Cell label="closing · content"  note={leaves}><Room above={150} below={150}><HoverCard isOpen trigger={<Anchor href="#">Meridian Digital</Anchor>} label="Meridian Digital"><span aria-hidden style={{ display: 'inline-block', inlineSize: 28, blockSize: 28, borderRadius: '50%', background: 'var(--pr-primary-soft)', marginInlineEnd: 12, verticalAlign: 'middle' }} /><strong>Meridian Digital</strong><br /><span style={caption}>Design studio · 12 members</span></HoverCard></Room></Cell>
      </Row>
      <Row name="Tooltip">
        <Cell label="hidden · content" height={140}><Tip visible={false} /></Cell>
        <Cell label="visible · rest" height={140}><Tip visible /></Cell>
      </Row>
      <Row name="Scrim">
        <Cell label="hidden · content"><Scene open={false} /></Cell>
        <Cell label="visible · rest"><Scene>{() => <Scrim isCentred={false}>{null}</Scrim>}</Scene></Cell>
      </Row>
      <Row name="Portal">
        <Cell label="mounted · rest"><span style={caption}>— no look of its own: it only says where an overlay is drawn</span></Cell>
        <Cell label="unmounted · content"><span style={caption}>— nothing is drawn</span></Cell>
      </Row>
      <Row name="Floating window">
        {(['at-rest · rest', 'dragging · lift', 'resizing · content', 'focus-visible · focus'] as const).map((label) => (
          <Cell key={label} label={label} height={190}>
            <div style={{ position: 'relative', blockSize: 160, transform: 'translate(0)' }}>
              <FloatingWindow label="Inspector" defaultRect={{ x: label.startsWith('dragging') ? 22 : 0, y: label.startsWith('dragging') ? 12 : 0, width: label.startsWith('resizing') ? 270 : 240, height: label.startsWith('resizing') ? 148 : 124 }}
                onClose={noop}
                state={label.startsWith('dragging') ? 'lift' : label.startsWith('focus') ? 'focus' : 'rest'}>
                <span style={caption}>{label.startsWith('resizing') ? 'Width 270 · Height 148' : 'Width 240 · Height 124'}</span>
              </FloatingWindow>
            </div>
          </Cell>
        ))}
      </Row>
      <Row name="Overlay arrow">
        <Cell label="at-rest · rest" height={110}>
          <div className="pr-frost" style={{ position: 'relative', inlineSize: 230, paddingBlock: 15, paddingInline: 18, borderRadius: 18, marginBlockStart: 14 }}>
            <span style={{ position: 'absolute', insetInlineStart: 33, insetBlockStart: -7 }}><i className="pr-overlay-arrow" style={{ display: 'block' }} /></span>
            Takes its overlay’s material
          </div>
        </Cell>
      </Row>

      <h2 style={{ marginBlock: 48, fontSize: 'var(--pr-text-body-size)' }}>From navigation</h2>
      <Row name="Command palette">
        <Cell label="closed · rest"><Scene open={false} /></Cell>
        {([['open · rest', {}], ['searching · held', { isSearching: true }], ['empty · content', {}], ['loading · held', { isLoading: true }]] as const).map(([label, props]) => (
          <Cell key={label} label={label}>
            <Scene tall>{(host) => (
              <CommandPalette isOpen onOpenChange={noop} onAction={noop} UNSTABLE_portalContainer={host} {...props}
                commands={label.startsWith('empty') ? [] : [{ id: 'q', label: 'Quarterly report', section: 'Reports' }, { id: 'r', label: 'Reports by region', section: 'Reports' }]} />
            )}</Scene>
          </Cell>
        ))}
      </Row>
      <Row name="Submenu">
        {(['closed · rest', 'open · rest', 'focus-visible · focus'] as const).map((label) => (
          <Cell key={label} label={label}>
            <Room above={200} below={200}>
            <MenuTrigger isOpen onOpenChange={noop}>
              <Button>Item</Button>
              <Menu label="Item">
                <MenuItem id="rename">Rename</MenuItem>
                <Submenu label="Move to" {...(label === 'closed · rest' ? {} : { state: 'convex' as const })}>
                  <Menu label="Move to"><MenuItem id="drafts" {...(label.startsWith('focus') ? { state: 'focus' as const } : {})}>Drafts</MenuItem><MenuItem id="shared">Shared</MenuItem></Menu>
                </Submenu>
                <MenuItem id="archive">Archive</MenuItem>
              </Menu>
            </MenuTrigger>
            </Room>
          </Cell>
        ))}
      </Row>
    </div>
  ),
};
