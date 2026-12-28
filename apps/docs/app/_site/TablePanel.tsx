import type { ReactNode } from 'react';

/* A reading table: raised Haze in a Frost panel. It scrolls sideways inside the
   plate where a phone has no room for its columns, and the keyboard can reach it. */
export function TablePanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="table-panel pr-frost">
      <div className="table-plate pr-haze raised">
        <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
          <table className="read-table">{children}</table>
        </div>
      </div>
    </div>
  );
}
