'use client';

import { useState } from 'react';
import { Icon } from './icons';

/** One section open at a time; the first starts open. */
export function Accordion({ items, answer }: { items: string[]; answer: string }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="flex max-w-[860px] flex-col gap-3">
      {items.map((title, i) => {
        const isOpen = open === i;
        return (
          <div key={title} className={`overflow-hidden rounded-2xl border border-line ${isOpen ? 'bg-cream' : 'bg-white'}`}>
            <h2>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`qa-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex min-h-16 w-full items-center justify-between gap-3 px-[22px] text-start text-[17px] font-bold text-plum"
              >
                <span className="flex items-center gap-3.5">
                  <span dir="ltr" className="flex size-[34px] flex-none items-center justify-center rounded-full bg-peach font-en text-sm text-rust">
                    {i + 1}
                  </span>
                  {title}
                </span>
                <Icon name="down" size={22} className={isOpen ? 'rotate-180' : ''} />
              </button>
            </h2>
            {isOpen && (
              <div id={`qa-${i}`} className="reading px-[22px] pb-[22px] text-ink">
                {answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
