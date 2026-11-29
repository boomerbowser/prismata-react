'use client';
/* Demo: Textarea with a character limit. */
import { TextArea } from '@prismata/react';

export default function Limit() {
  return <TextArea label="Feedback" description="What could be clearer?" maxLength={140} />;
}
