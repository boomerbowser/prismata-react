'use client';
/* Demo: Permission screen. */
import { PermissionScreen } from '@prismata/react';

export default function Camera() {
  return (
    <PermissionScreen permission="Camera access" onRequest={() => {}} requestLabel="Allow the camera">
      Scanning a receipt needs the camera. Nothing is recorded or kept.
    </PermissionScreen>
  );
}
