import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { AudioPlayer } from '../AudioPlayer/index.js';
import { Gallery } from '../Gallery/index.js';
import { MediaControls, type MediaControlsProps } from '../MediaControls/index.js';
import { episodeAudio, harbourCaptionsEnglish, harbourVideo, photos } from '../../../.storybook/fixtures/index.js';
import { VideoPlayer } from './index.js';

const meta = {
  title: 'Media/The board',
  component: VideoPlayer,
  parameters: {
    docs: { description: { component: 'The category as the baseline draws it, in the board\'s order (09 Media and commerce). The players read their state from the element, so playing, buffering and ended are drawn on the transport.' } },
  },
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj;

const Row = ({ children }: { children: ReactNode }): React.JSX.Element => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>{children}</div>;
const Cell = ({ children, width = 384 }: { children: ReactNode; width?: number }): React.JSX.Element => <div style={{ inlineSize: width, maxInlineSize: '100%' }}>{children}</div>;
const Bar = (props: Partial<MediaControlsProps> & { mediaLabel: string }): React.JSX.Element => (
  <Cell width={336}><MediaControls isPlaying={false} onPlayPause={() => {}} currentTime={78} duration={204} onSeek={() => {}} {...props} /></Cell> /* prismata-allow-literal: the board's transport */
);

export const EveryState: Story = {
  name: 'Every state, as the board',
  render: () => (
    <div style={{ display: 'grid', gap: 48, maxInlineSize: 1200 }}>
      <Row>
        <Cell><VideoPlayer label="The harbour" aspectRatio="4 / 3" fit="cover" allowFullScreen={false} allowPictureInPicture={false}><source src={harbourVideo} type="video/mp4" /></VideoPlayer></Cell>
        <Cell width={720}><VideoPlayer label="The harbour, with captions" allowFullScreen={false}><source src={harbourVideo} type="video/mp4" /><track kind="captions" srcLang="en" label="English" src={harbourCaptionsEnglish} default /></VideoPlayer></Cell>
      </Row>
      <Row>
        <Cell><AudioPlayer label="Field notes, episode 12" title="Field notes, ep. 12" subtitle="Meridian Radio" cover={<img src={photos.bay} alt="" />}><source src={episodeAudio} type="audio/mp4" /></AudioPlayer></Cell>
        <Cell><AudioPlayer label="Field notes, episode 13" title="Field notes, ep. 13" subtitle="Meridian Radio"><source src={episodeAudio} type="audio/mp4" /></AudioPlayer></Cell>
      </Row>
      <Row>
        <Bar mediaLabel="one" currentTime={0} />
        <Bar mediaLabel="two" isPlaying />
        <Bar mediaLabel="three" />
        <Bar mediaLabel="four" isPlaying isBuffering bufferedTo={118} />
        <Bar mediaLabel="five" currentTime={204} isEnded />
      </Row>
      <Row>
        <Cell width={354}><Gallery label="Places" items={(['bay', 'pebbleBeach', 'pier', 'lighthouse', 'mooredBoat', 'headland'] as const).map((id) => ({ id, label: id, thumbnail: <img src={photos[id]} alt="" /> }))} /></Cell>{/* prismata-allow-literal: three thumbnails across, as the board */}
      </Row>
    </div>
  ),
};
