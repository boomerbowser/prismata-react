'use client';
/* Demo: Offline screen with retry. */
import { useState } from 'react';
import { OfflineScreen } from '@prismata/react';

export default function Retry() {
  const [retrying, setRetrying] = useState(false);
  return (
    <OfflineScreen isReconnecting={retrying} onRetry={() => setRetrying(true)}>
      Your changes are saved on this device and will sync when you are back online.
    </OfflineScreen>
  );
}
