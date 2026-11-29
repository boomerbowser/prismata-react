'use client';
/* Demo: Master detail. */
import { useState } from 'react';
import { List, ListItem, MasterDetail, Text } from '@prismata/react';

const messages = [{ id: 'a', from: 'Grace', body: 'Can you check the Q3 figures?' }, { id: 'b', from: 'Alan', body: 'Draft attached.' }];

export default function Inbox() {
  const [selected, setSelected] = useState<string | null>(null);
  const message = messages.find((m) => m.id === selected);
  return (
    <MasterDetail
      selectedKey={selected}
      listLabel="Messages"
      detailLabel="Message"
      list={<List>{messages.map((m) => <ListItem key={m.id} isSelected={m.id === selected} onPress={() => setSelected(m.id)}>{m.from}</ListItem>)}</List>}
      emptySelection={<Text>Choose a message.</Text>}
    >
      {message ? <Text>{message.body}</Text> : null}
    </MasterDetail>
  );
}
