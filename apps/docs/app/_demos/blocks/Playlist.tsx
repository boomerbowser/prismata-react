'use client';
/* Demo: PlaylistBlock with keyboard reordering. */
import { useState } from 'react';
import { PlaylistBlock } from '@prismata/react/blocks';

const initial = [
  { id: 't1', title: 'Harbour', titleText: 'Harbour', artist: 'The Tides', duration: '3:12' },
  { id: 't2', title: 'Headland', titleText: 'Headland', artist: 'The Tides', duration: '4:05' },
  { id: 't3', title: 'Low water', titleText: 'Low water', artist: 'Morrow', duration: '2:48' },
];

export default function Playlist() {
  const [tracks, setTracks] = useState(initial);
  return (
    <PlaylistBlock
      label="Up next"
      tracks={tracks}
      nowPlaying="t1"
      onReorder={(ids) => setTracks(ids.map((id) => tracks.find((t) => t.id === id)!))}
      onPlay={() => {}}
    />
  );
}
