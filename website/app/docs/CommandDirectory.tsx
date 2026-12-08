'use client';

import { useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { buttonStyles } from '../components/ui/buttonStyles';
import { CATEGORIES, COMMANDS, type Category } from './commands';

type Filter = 'All' | Category;
const FILTERS: Filter[] = ['All', ...CATEGORIES];

export default function CommandDirectory() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Filter>('All');
  const inputId = useId();

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return COMMANDS.filter((item) => {
      const inCategory = category === 'All' || item.category === category;
      const matches =
        needle === '' || item.command.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle);
      return inCategory && matches;
    });
  }, [query, category]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between">
        <p className="text-text-muted">
          Reference for all {COMMANDS.length} built-in commands and shortcuts.
        </p>
        <div className="relative w-full tablet:w-72">
          <label htmlFor={inputId} className="sr-only">
            Filter commands
          </label>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            id={inputId}
            type="search"
            placeholder="Filter commands"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 w-full rounded-sm border border-border-subtle bg-surface-sunken py-2 pl-9 pr-3 font-mono text-base text-text-primary placeholder:text-text-muted tablet:text-sm"
          />
        </div>
      </div>

      <div role="group" aria-label="Filter by category" className="mb-4 flex gap-2 overflow-x-auto pb-1.5">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={`${buttonStyles(category === item ? 'chip-active' : 'chip')} shrink-0`}
          >
            {item}
          </button>
        ))}
      </div>

      <p role="status" className="sr-only">
        {visible.length} {visible.length === 1 ? 'command' : 'commands'} shown
      </p>

      <div className="border-t border-border-subtle">
        {visible.length === 0 ? (
          <div className="py-10">
            <p className="mb-3 text-text-muted">No commands match &quot;{query}&quot;.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className={buttonStyles('secondary')}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ul>
            {visible.map((item) => (
              <li
                key={item.command}
                className="flex flex-col gap-2 border-b border-border-subtle px-4 py-3.5 last:border-b-0 hover:bg-surface-elevated tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-4"
              >
                <div className="flex flex-col gap-1.5 tablet:flex-row tablet:items-center tablet:gap-3.5">
                  <code className="w-fit text-sm font-medium text-accent-text">
                    {item.command}
                  </code>
                  <span className="text-sm text-text-muted">{item.description}</span>
                </div>
                <span className="w-fit shrink-0 font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
                  {item.category}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
