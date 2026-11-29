'use client';
/* Demo: Pagination. */
import { useState } from 'react';
import { Pagination } from '@prismata/react';

export default function Pages() {
  const [page, setPage] = useState(4);
  return <Pagination total={12} page={page} onPageChange={setPage} aria-label="Results pages" />;
}
