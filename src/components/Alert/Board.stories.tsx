import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type ReactNode } from 'react';
import { Alert } from './Alert.js';
import { Toast } from '../Toast/Toast.js';
import { Notification } from '../Notification/Notification.js';
import { Progress } from '../Progress/Progress.js';
import { RingProgress } from '../RingProgress/RingProgress.js';
import { Loader } from '../Loader/Loader.js';
import { Skeleton, SkeletonBox } from '../Skeleton/Skeleton.js';
import { LoadingOverlay } from '../LoadingOverlay/LoadingOverlay.js';
import { EmptyState } from '../EmptyState/EmptyState.js';
import { Result } from '../Result/Result.js';
import { Popconfirm } from '../Popconfirm/Popconfirm.js';
import { Tour } from '../Tour/Tour.js';
import { SemiCircleProgress } from '../SemiCircleProgress/SemiCircleProgress.js';
import { MeterGroup } from '../MeterGroup/MeterGroup.js';
import { Banner } from '../Banner/Banner.js';
import { Button } from '../Button/Button.js';

const meta = {
  title: 'Feedback/Board',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Every feedback component in the states `05 Navigation, overlays and feedback` draws, in the board\'s '
          + 'order. A movement is drawn settled, as the board notes. The tour and the popconfirm are held open '
          + 'inside a scene of their own.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const noop = (): void => undefined;
const caption: React.CSSProperties = { fontSize: 'var(--pr-text-caption-size)', color: 'var(--pr-muted)' };

function Cell({ label, children, note, width = 250 }: { label: string; children: ReactNode; note?: string; width?: number }): React.JSX.Element {
  return (
    <div style={{ display: 'grid', gap: 8, alignContent: 'start', justifyItems: 'start', inlineSize: width }}>
      <span style={caption}>{label}</span>
      {children}
      {note ? <span style={{ ...caption, maxInlineSize: width }}>{note}</span> : null}
    </div>
  );
}
function Row({ name, children }: { name: string; children: ReactNode }): React.JSX.Element {
  return (
    <section style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start', marginBlockEnd: 40 }}>
      <h3 style={{ margin: 0, inlineSize: 120, fontSize: 'var(--pr-text-caption-size)', fontWeight: 700 }}>{name}</h3>
      {children}
    </section>
  );
}

/* A scene an overlay or a region acts on (build.js sceneBox). */
const SCENE: React.CSSProperties = { position: 'relative', inlineSize: 320, blockSize: 248, overflow: 'hidden', transform: 'translate(0)', borderRadius: 'var(--pr-radius)' };
function Scene({ children, wrap, tall }: { tall?: boolean; children?: (host: HTMLElement, publish: React.RefObject<HTMLButtonElement | null>) => ReactNode; wrap?: (content: ReactNode) => ReactNode }): React.JSX.Element {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const publish = useRef<HTMLButtonElement | null>(null);
  const content = (
    <>
      <div className="pr-resin panel" style={{ position: 'absolute', insetInline: 12, insetBlockStart: 12, blockSize: 112, borderRadius: 'var(--pr-radius)' }}>
        <div className="pr-haze" style={{ position: 'absolute', inset: 16, paddingBlock: 14, paddingInline: 24 }}>
          <strong style={{ display: 'block' }}>Quarterly report</strong>
          <span style={caption}>Revenue grew across every region.</span>
        </div>
      </div>
      <Button ref={publish} variant="primary" style={{ position: 'absolute', insetInlineStart: 12, insetBlockStart: 140 }}>Publish</Button>
    </>
  );
  return (
    <div className="pr-plastic" style={tall ? { ...SCENE, blockSize: 340 } : SCENE}>
      {wrap ? wrap(content) : content}
      <div ref={setHost} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      {host ? children?.(host, publish) : null}
    </div>
  );
}

const undo = <Button>Undo</Button>;

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => {
    return (
      <div>
        <Row name="Alert">
          <Cell label="success · signal" width={350}><Alert status="success" title="Changes saved">Your edits are live.</Alert></Cell>
          <Cell label="attention · signal" width={350}><Alert status="attention" title="Storage almost full">2 GB of 20 GB left.</Alert></Cell>
          <Cell label="danger · signal" width={350}><Alert status="danger" title="Couldn't save">Check your connection.</Alert></Cell>
          <Cell label="info · signal" width={350}><Alert status="info" title="New version ready">Restart to update.</Alert></Cell>
          <Cell label="dismissible · content" width={350}><Alert status="info" title="Update available" dismissible>Restart to update.</Alert></Cell>
        </Row>
        <Row name="Toast">
          <Cell label="entering · content" note="Settles to this form · core gives this movement no recipe" width={420}><ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Toast title="Report published" action={undo} onDismiss={noop} /></ul></Cell>
          <Cell label="visible · rest" width={420}><ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Toast title="Report published" action={undo} onDismiss={noop} /></ul></Cell>
          <Cell label="leaving · content" note="Leaves from this form · core gives this movement no recipe" width={420}><ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Toast title="Report published" action={undo} onDismiss={noop} /></ul></Cell>
          <Cell label="persistent · rest" note="Stays until dismissed" width={420}><ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Toast title="Report published" onDismiss={noop} /></ul></Cell>
          <Cell label="stacked · content" width={420}><div style={{ position: 'relative', paddingBlockEnd: 28 }}>{[2, 1].map((i) => <div key={i} className="pr-frost" aria-hidden="true" style={{ position: 'absolute', insetInline: i * 8, insetBlockStart: i * 12, blockSize: 76 }} />)}<ul style={{ position: 'relative', margin: 0, padding: 0, listStyle: 'none' }}><Toast title="Report published" action={undo} onDismiss={noop} /></ul></div></Cell>
        </Row>
        <Row name="Notification">
          <Cell label="unread · signal" width={330}>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Notification title="Ada commented" unread timestamp="2 min ago" onDismiss={noop}>“Looks good to ship.”</Notification></ul>
          </Cell>
          <Cell label="read · rest" width={330}>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}><Notification title="Ada commented" timestamp="2 min ago" onDismiss={noop}>“Looks good to ship.”</Notification></ul>
          </Cell>
          <Cell label="dismissed · content"><span style={caption}>— dismissed: not shown</span></Cell>
        </Row>
        <Row name="Progress">
          <Cell label="determinate · content" width={260}><Progress label="Uploading" value={62} hideLabel /></Cell>
          <Cell label="indeterminate · held" width={260}><Progress label="Working…" /></Cell>
          <Cell label="complete · signal" width={260}><Progress label="Done" value={100} /></Cell>
          <Cell label="error · signal" width={260}><Progress label="Couldn't finish" value={40} state="error" /></Cell>
          <Cell label="paused · quiet" width={260}><Progress label="Paused at 62%" value={62} state="paused" /></Cell>
        </Row>
        <Row name="Ring progress">
          <Cell label="determinate · content" width={150}><RingProgress label="Upload" value={62} centre="62%" /></Cell>
          <Cell label="indeterminate · held" width={150}><RingProgress label="Working" /></Cell>
          <Cell label="complete · signal" width={150}><RingProgress label="Done" value={100} /></Cell>
          <Cell label="error · signal" width={150}><RingProgress label="Couldn't finish" value={40} state="error" /></Cell>
        </Row>
        <Row name="Loader">
          <Cell label="visible · rest" width={150}><Loader label="Loading" hideLabel /></Cell>
          <Cell label="hidden · content" width={150}><span style={caption}>— not shown</span></Cell>
        </Row>
        <Row name="Skeleton">
          <Cell label="loading · held" width={260}>
            <Skeleton loading layout="media" style={{ inlineSize: 240 }} placeholder={<><SkeletonBox shape="circle" /><SkeletonBox shape="text" width="97%" /><SkeletonBox shape="text" width="70%" /></>} />
          </Cell>
          <Cell label="resolving · held" note="Content arrives in place" width={260}>
            <Skeleton loading={false} placeholder={null}><strong>Quarterly report</strong></Skeleton>
          </Cell>
        </Row>
        <Row name="Loading overlay">
          <Cell label="hidden · content" width={330}><Scene wrap={(c) => <LoadingOverlay loading={false} label="Refreshing" style={{ position: 'absolute', inset: 0 }}>{c}</LoadingOverlay>} /></Cell>
          <Cell label="visible · rest" width={330}><Scene wrap={(c) => <LoadingOverlay loading label="Refreshing" style={{ position: 'absolute', inset: 0 }}>{c}</LoadingOverlay>} /></Cell>
        </Row>
        <Row name="Empty state">
          <Cell label="empty · content" width={330}><EmptyState state="empty" title="No projects yet" actions={<Button>New project</Button>}>Create one to get started.</EmptyState></Cell>
          <Cell label="no-results · content" width={330}><EmptyState state="no-results" title="No results" actions={<Button>Clear search</Button>}>Try a different search.</EmptyState></Cell>
          <Cell label="error · signal" width={330}><EmptyState state="error" title="Couldn't load" actions={<Button>Try again</Button>}>Check your connection.</EmptyState></Cell>
          <Cell label="unauthorised · signal" width={330}><EmptyState state="unauthorised" title="No access" actions={<Button>Request access</Button>}>Ask an owner for access.</EmptyState></Cell>
        </Row>
        <Row name="Result">
          {([['success', 'Payment sent', 'A receipt is on its way.', 'Done'], ['error', 'Payment failed', 'Nothing was charged.', 'Try again'],
            ['warning', 'Check your details', 'Some fields need a look.', 'Review'], ['info', 'Update ready', 'Restart to finish.', 'Restart'],
            ['not-found', 'Page not found', 'It may have moved.', 'Go home'], ['unauthorised', 'No access', 'Ask an owner for access.', 'Request access']] as const).map(([outcome, title, body, action]) => (
            <Cell key={outcome} label={`${outcome} · signal`} width={330}><Result outcome={outcome} title={title} actions={<Button>{action}</Button>}>{body}</Result></Cell>
          ))}
        </Row>
        <Row name="Inline confirm">
          <Cell label="closed · rest" width={330}><Popconfirm label="Delete this file?" isOpen={false} onOpenChange={noop}><Button variant="danger">Delete</Button></Popconfirm></Cell>
          <Cell label="open · rest" width={330}><div style={{ blockSize: 230 }}><Popconfirm label="Delete this file?" isOpen onOpenChange={noop} destructive><Button variant="danger">Delete</Button></Popconfirm></div></Cell>
          <Cell label="pending · held" width={330}><div style={{ blockSize: 230 }}><Popconfirm label="Delete this file?" isOpen onOpenChange={noop} destructive pending><Button variant="danger">Delete</Button></Popconfirm></div></Cell>
        </Row>
        <Row name="Tour">
          <Cell label="hidden · content" width={330}><Scene tall /></Cell>
          <Cell label="active · rest" width={330}>
            <Scene tall>{(host, publish) => <Tour isOpen container={host} steps={[{ title: 'Step', children: 'Skipped' }, { target: publish, title: 'Publish here' }, { title: 'Review', children: 'Later.' }, { title: 'Done', children: 'Later.' }]} step={1} />}</Scene>
          </Cell>
        </Row>
        <Row name="Semi-circle progress">
          <Cell label="determinate · content" width={200}><SemiCircleProgress label="Upload" value={62} /></Cell>
          <Cell label="indeterminate · held" width={200}><SemiCircleProgress label="Working" /></Cell>
        </Row>
        <Row name="Meter group">
          <Cell label="at-rest · rest" width={280}>
            <MeterGroup label="Storage" segments={[{ name: 'Docs', value: 45 }, { name: 'Media', value: 30, status: 'danger' }, { name: 'Other', value: 15, status: 'attention' }]} total={100} />
          </Cell>
          <Cell label="focus-visible · focus" width={280}>
            <MeterGroup label="Storage" state="focus" segments={[{ name: 'Docs', value: 45 }, { name: 'Media', value: 30, status: 'danger' }, { name: 'Other', value: 15, status: 'attention' }]} total={100} />
          </Cell>
        </Row>
        <Row name="Banner">
          <Cell label="hidden · content" width={330}><span style={caption}>— hidden: not shown</span></Cell>
          <Cell label="shown · rest" width={410}><Banner status="info" onDismiss={noop}>Maintenance at 22:00</Banner></Cell>
          <Cell label="dismissed · content" width={330}><span style={caption}>— dismissed: not shown</span></Cell>
          <Cell label="focus-visible · focus" width={410}><Banner status="info" onDismiss={noop} dismissState="focus">Maintenance at 22:00</Banner></Cell>
        </Row>
      </div>
    );
  },
};
