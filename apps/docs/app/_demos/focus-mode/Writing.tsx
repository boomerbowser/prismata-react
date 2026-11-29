'use client';
/* Demo: Focus mode hiding chrome around the content. */
import { useState } from 'react';
import { Button, FocusMode, Group, Text } from '@prismata/react';

export default function Writing() {
  const [on, setOn] = useState(false);
  return (
    <FocusMode isOn={on} chrome={<Group gap="sm"><Button variant="quiet">Format</Button><Button variant="quiet">Comments</Button></Group>}>
      <Text>The draft, with nothing else on screen.</Text>
      <Button onPress={() => setOn((was) => !was)}>{on ? 'Leave focus mode' : 'Focus mode'}</Button>
    </FocusMode>
  );
}
