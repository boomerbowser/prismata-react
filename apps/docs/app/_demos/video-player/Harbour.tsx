'use client';
/* Demo: Video player with captions in two languages. */
import { VideoPlayer } from '@prismata/react';

export default function Harbour() {
  return (
    <VideoPlayer label="The harbour" style={{ maxInlineSize: 640 }}>
      <source src="/demo/harbour.mp4" type="video/mp4" />
      <track kind="captions" srcLang="en" label="English" src="/demo/harbour.en.vtt" />
      <track kind="subtitles" srcLang="fr" label="Français" src="/demo/harbour.fr.vtt" />
    </VideoPlayer>
  );
}
