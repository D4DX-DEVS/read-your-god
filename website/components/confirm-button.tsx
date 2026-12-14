'use client';

import type { ReactNode } from 'react';

/** Submit button that asks first; put it inside the <form> whose action it confirms. */
export function ConfirmButton({ question, className, children }: { question: string; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
