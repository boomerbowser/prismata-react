'use client';
/* Demo: App bar inside a page, so not the banner. */
import { AppBar, Button } from '@prismata/react';

export default function Section() {
  return (
    <AppBar
      title="Reports"
      titleAs="h2"
      isBanner={false}
      actions={(
        <>
          <Button variant="quiet">Export</Button>
          <Button variant="primary">New report</Button>
        </>
      )}
    />
  );
}
