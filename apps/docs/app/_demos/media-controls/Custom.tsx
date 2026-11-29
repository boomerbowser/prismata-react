'use client';
/* Demo: Media controls driving your own state. */
import { useState } from 'react';
import { MediaControls } from '@prismata/react';

export default function Custom() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(42);
  return (
    <MediaControls
      mediaLabel="Slideshow"
      isPlaying={playing}
      onPlayPause={() => setPlaying((was) => !was)}
      currentTime={time}
      duration={180}
      onSeek={setTime}
      onSkip={(s) => setTime((t) => Math.max(0, Math.min(180, t + s)))}
    />
  );
}
