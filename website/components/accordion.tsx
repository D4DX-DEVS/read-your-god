'use client';

import { useState } from 'react';
import { Icon } from './icons';

/** One section open at a time; the first starts open. */
export function Accordion({ items, answer }: { items: string[]; answer: string }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="max-w-3xl border-t border-line">
      {items.map((title, i) => {
        const isOpen = open === i;
        return (
          <div key={title} className="border-b border-line">
            <h2 className="m-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`qa-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex min-h-[72px] w-full items-center justify-between gap-4 py-4 text-start text-xl font-semibold text-ink hover:text-plum"
              >
                {title}
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen ? 'bg-plum text-paper' : 'bg-mist text-ink'}`}>
                  <Icon name="down" size={18} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </span>
              </button>
            </h2>
            {isOpen && (
              <div id={`qa-${i}`} className="reading pb-7 text-ink">
                {answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
