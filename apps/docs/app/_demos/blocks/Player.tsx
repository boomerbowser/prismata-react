'use client';
/* Demo: PlayerShell with metadata and a queue. */
import { useState } from 'react';
import { PlayerShell } from '@prismata/react/blocks';

const tracks = [
  { id: 'h', title: 'The harbour', titleText: 'The harbour', duration: '0:08' },
  { id: 'l', title: 'Low water', titleText: 'Low water', duration: '0:08' },
];

export default function Player() {
  const [order, setOrder] = useState(tracks);
  const [playing, setPlaying] = useState('h');
  return (
    <PlayerShell
      label="The harbour"
      metadata={{ title: 'The harbour', subtitle: 'A short film', description: 'Boats at their moorings before the morning tide.' }}
      queue={{ label: 'Up next', tracks: order, nowPlaying: playing, onReorder: (ids) => setOrder(ids.map((id) => tracks.find((t) => t.id === id)!)), onPlay: setPlaying }}
    >
      <source src="/demo/harbour.mp4" type="video/mp4" />
      <track kind="captions" srcLang="en" label="English" src="/demo/harbour.en.vtt" />
    </PlayerShell>
  );
}
