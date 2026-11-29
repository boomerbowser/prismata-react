'use client';
/* Demo: Segmented control. */
import { useState } from 'react';
import { SegmentedControl } from '@prismata/react';

export default function View() {
  const [view, setView] = useState('week');
  return (
    <SegmentedControl
      label="Calendar view"
      value={view}
      onChange={setView}
      options={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year', isDisabled: true },
      ]}
    />
  );
}
