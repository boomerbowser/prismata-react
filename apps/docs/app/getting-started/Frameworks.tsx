'use client';

/* One framework at a time: tabs where they fit, a list to choose from on a
 * phone. Both hold the same choice. */
import { useState } from 'react';
import { Select, Tabs } from '@prismata/react';
import { Code } from '../_site/Code';

export interface Framework { id: string; label: string; file: string; note: string; code: string }

export function Frameworks({ frameworks }: { frameworks: Framework[] }) {
  const [chosen, setChosen] = useState(frameworks[0]!.id);
  return (
    <div className="frameworks">
      <Select
        className="frameworks-list" label="Framework" value={chosen} onChange={(id) => { if (id !== null) setChosen(String(id)); }}
        options={frameworks.map((f) => ({ value: f.id, label: f.label }))}
      />
      <Tabs
        className="frameworks-tabs bare-tabs" label="Framework" selectedKey={chosen} onSelectionChange={(id) => setChosen(String(id))}
        items={frameworks.map((f) => ({
          id: f.id,
          label: f.label,
          content: <><p className="framework-note">{f.note}</p><Code source={f.code} filename={f.file} subject={`the ${f.label} code`} /></>,
        }))}
      />
    </div>
  );
}
