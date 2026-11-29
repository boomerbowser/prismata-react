'use client';
/* Demo: Checkbox group with a description. */
import { Checkbox, CheckboxGroup } from '@prismata/react';

export default function Notify() {
  return (
    <CheckboxGroup label="Notify me about" description="You can change this later." defaultValue={['mentions']}>
      <Checkbox value="mentions">Mentions</Checkbox>
      <Checkbox value="replies">Replies to my comments</Checkbox>
      <Checkbox value="releases">New releases</Checkbox>
    </CheckboxGroup>
  );
}
