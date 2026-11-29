'use client';
/* Demo: SettingsBlock with deferred save. Change a switch to see the save bar. */
import { useState } from 'react';
import { Switch } from '@prismata/react';
import { SettingsBlock, type SettingsState } from '@prismata/react/blocks';

export default function Settings() {
  const [state, setState] = useState<SettingsState>('at-rest');
  const dirty = () => setState('dirty');
  return (
    <SettingsBlock
      title="Settings"
      state={state}
      onSave={() => { setState('saving'); setTimeout(() => setState('saved'), 600); }}
      onDiscard={() => setState('at-rest')}
      groups={[
        { id: 'mail', title: 'Email', description: 'What we send you, and how often.', children: (
          <>
            <Switch defaultSelected onChange={dirty}>Weekly summary</Switch>
            <Switch onChange={dirty}>Product news</Switch>
          </>
        ) },
        { id: 'privacy', title: 'Privacy', description: 'Who can see what.', children: (
          <Switch defaultSelected onChange={dirty}>Show my status</Switch>
        ) },
      ]}
    />
  );
}
