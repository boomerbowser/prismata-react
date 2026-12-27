'use client';
/* Demo: one nav link, for the page's live controls. */
import { NavLink } from '@prismata/react';

export default function Play() {
  return <NavLink href="#profile" isCurrent>Profile</NavLink>;
}
