'use client';

/* MediaControls: the shared transport, used by both players.
 *
 * "Each control is a button with a name; play and pause are one toggle with a
 * pressed state." With two buttons swapped by state, the one a reader has
 * focused disappears when they press it, and focus falls to the document. A
 * toggle stays in place, keeps focus, and reports the change: a screen reader
 * announces "playing" as "Play, pressed".
 *
 * "The scrubber is a slider announcing time, not a progress bar." A progress
 * bar only reports, and a scrubber is something a person moves. It also has to
 * speak a time: `1:23` is right on the screen and wrong in an announcement,
 * where it reads as "one colon twenty-three". The display takes `formatTime` and
 * the thumb takes `speakPosition`, and `src/media/time.ts` owns both so the two
 * players cannot format a second differently.
 *
 * The bar is a Resin pill, and every control in it is a round Resin button of its
 * own, 44 across and 16 from the next (build.js transport). Play dips while the media
 * plays, without the selected tint, because playing is not a choice. The time is one
 * Haze readout after the track. When the bar is too narrow for one row, the controls
 * after the readout take a second row together.
 *
 * Buffering is announced as well as drawn. A spinner on a control bar reaches
 * only sighted readers.
 */
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { IconButton } from '../IconButton/IconButton.js';
import { Slider } from '../Slider/Slider.js';
import { Glyph } from '../../icons/Glyph.js';
import { formatTime, speakPosition, speakTime } from '../../media/time.js';
import { cx } from '../../styles/cx.js';
import styles from './MediaControls.module.scss';

export interface MediaControlsProps
  /* `onVolumeChange` is also a DOM media event, and a `<div>` inherits the
     handler for it. Ours takes a number and React's takes an event. It is
     dropped from the inherited set instead of renamed, because `onVolumeChange`
     is the name a person would look for. */
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onVolumeChange'> {
  isPlaying: boolean;
  onPlayPause: () => void;
  /** Seconds. */
  currentTime: number;
  duration: number;
  onSeek: (to: number) => void;
  /** Waiting for data. This differs from paused, and is announced. */
  isBuffering?: boolean;
  /** Seconds loaded so far, drawn on the track ahead of the playhead while buffering. */
  bufferedTo?: number;
  /** It has played to the end, so the play control shows that it starts over. */
  isEnded?: boolean;
  isMuted?: boolean;
  onMuteToggle?: () => void;
  /** 0 to 1. Omit the handler and the volume slider does not appear. */
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  /** Seconds to jump. Omit and the skip controls do not appear. */
  skipBy?: number;
  onSkip?: (seconds: number) => void;
  /** Extra controls at the end of the bar, such as captions, full screen or a playlist. */
  children?: ReactNode;
  /** What is being played, for the controls' names. */
  mediaLabel?: string;
}

/** The board's glyph in a transport control. Core's drawings already carry the 1.5 of R-65. */
const GLYPH = 16;

export const MediaControls = forwardRef<HTMLDivElement, MediaControlsProps>(
  function MediaControls({
    isPlaying, onPlayPause, currentTime, duration, onSeek, isBuffering = false, bufferedTo, isEnded = false,
    isMuted = false, onMuteToggle, volume, onVolumeChange, skipBy = 10, onSkip,
    children, mediaLabel, className, ...props
  }, ref): ReactNode {
    const of = mediaLabel ? ` ${mediaLabel}` : '';
    /* Before the metadata arrives there is no duration, and a scrubber with a
       range of nought cannot be operated. It is disabled and says so, instead
       of claiming a length nobody knows yet. */
    const known = Number.isFinite(duration) && duration > 0;

    return (
      <div {...props} ref={ref} className={cx('pr-resin', 'transport', styles['bar'], className)} data-buffering={isBuffering ? '' : undefined}>
        <div className={styles['lead']}>
          {onSkip ? (
            <IconButton
              className={styles['control'] ?? ''}
              data-pr-part="skip"
              label={`Back ${skipBy} seconds`}
              icon={<Glyph name="chevrons-left" size={GLYPH} />}
              onPress={() => onSkip(-skipBy)}
            />
          ) : null}

          {/* One toggle. Its name stays "Play" and its pressed state changes. If
              both the name and the icon changed, the reader who pressed it would
              have to work out which control they now have. While it waits for data
              the ring takes the glyph's place, and it can still be pressed. */}
          <IconButton
            className={cx(styles['control'], styles['play'])}
            label={`Play${of}`}
            icon={<Glyph name={isPlaying ? 'pause' : isEnded ? 'refresh' : 'play'} size={GLYPH} />}
            isSelected={isPlaying}
            isPending={isBuffering}
            onPress={onPlayPause}
          />

          {onSkip ? (
            <IconButton
              className={styles['control'] ?? ''}
              data-pr-part="skip"
              label={`Forward ${skipBy} seconds`}
              icon={<Glyph name="chevrons-right" size={GLYPH} />}
              onPress={() => onSkip(skipBy)}
            />
          ) : null}
        </div>

        <Slider
          className={styles['scrubber'] ?? ''}
          label={`Seek${of}`}
          hideOutput
          hideLabel
          minValue={0}
          maxValue={known ? duration : 1}
          step={1}
          value={Math.min(currentTime, known ? duration : 1)}
          {...(isBuffering && known && bufferedTo !== undefined ? { bufferedValue: bufferedTo } : {})}
          isDisabled={!known}
          onChange={(next) => onSeek(next)}
          /* What the thumb says. `1:23` is not a time to a screen reader. */
          valueText={(at) => speakPosition(at, known ? duration : 0)}
        />

        <span className={cx('time', styles['time'])} data-pr-part="time">
          <span>{formatTime(currentTime)}</span>
          {' / '}
          <span>{known ? formatTime(duration) : '--:--'}</span>
        </span>

        {onMuteToggle || (onVolumeChange && volume !== undefined) || children ? (
          <div className={styles['trail']} data-pr-part="trail">
            {onMuteToggle ? (
              <IconButton
                className={styles['control'] ?? ''}
                label={`Mute${of}`}
                icon={<Glyph name={isMuted ? 'volume-off' : 'volume'} size={GLYPH} />}
                isSelected={isMuted}
                onPress={onMuteToggle}
              />
            ) : null}

            {onVolumeChange && volume !== undefined ? (
              <Slider
                className={styles['volume'] ?? ''}
                label="Volume"
                hideOutput
                hideLabel
                minValue={0}
                maxValue={1}
                step={0.05}
                value={volume}
                onChange={(next) => onVolumeChange(next)}
                formatOptions={{ style: 'percent' }}
              />
            ) : null}

            {children}
          </div>
        ) : null}

        {/* Announced as well as drawn, because a spinner on the bar reaches only
            sighted readers. Polite, because the reader is waiting and should not
            be interrupted. */}
        <span role="status" className={styles['announcement']}>
          {isBuffering ? `Buffering at ${speakTime(currentTime)}` : ''}
        </span>
      </div>
    );
  },
);
