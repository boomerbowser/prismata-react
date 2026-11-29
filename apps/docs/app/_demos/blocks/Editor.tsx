'use client';
/* Demo: EditorBlock with a save state. Bring your own editor engine. */
import { useState } from 'react';
import { EditorBlock, type EditorState } from '@prismata/react/blocks';

export default function Editor() {
  const [state, setState] = useState<EditorState>('at-rest');
  return (
    <EditorBlock
      label="Release notes"
      state={state}
      onSave={() => { setState('saving'); setTimeout(() => setState('saved'), 600); }}
      editor={(
        <div role="textbox" aria-multiline="true" aria-label="Release notes" contentEditable suppressContentEditableWarning
          onInput={() => setState('dirty')} style={{ minBlockSize: 160, outline: 'none' }}>
          This release adds the documentation site and five guides.
        </div>
      )}
    />
  );
}
