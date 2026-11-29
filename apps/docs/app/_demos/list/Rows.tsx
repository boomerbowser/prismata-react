'use client';
/* Demo: List with links, a button row and a trailing action. */
import { Button, List, ListItem } from '@prismata/react';

export default function Rows() {
  return (
    <List separated>
      <ListItem href="#invoice-1042" trailing="€1,200">Invoice 1042</ListItem>
      <ListItem href="#invoice-1043" trailing="€480">Invoice 1043</ListItem>
      <ListItem onPress={() => {}} trailing={<Button variant="quiet">Remind</Button>}>Invoice 1044, overdue</ListItem>
    </List>
  );
}
