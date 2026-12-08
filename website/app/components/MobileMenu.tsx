'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Menu, X } from 'lucide-react';
import { buttonStyles } from './ui/buttonStyles';

type Props = { links: readonly { href: string; label: string }[] };

/** The only client part of the navbar: the phone menu toggle. */
export default function MobileMenu({ links }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
        className={`${buttonStyles('secondary')} min-w-11 px-0 tablet:hidden`}
      >
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>

      {open && (
        <nav
          id={panelId}
          aria-label="Mobile"
          className="absolute inset-x-0 top-17 flex flex-col gap-1 border-b border-border-subtle bg-surface-elevated px-4 py-4 tablet:hidden"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="flex min-h-11 items-center rounded-sm px-2 text-text-primary hover:bg-surface-sunken"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/docs"
            onClick={close}
            className="flex min-h-11 items-center gap-2 rounded-sm px-2 font-medium text-accent-text hover:bg-surface-sunken"
          >
            <BookOpen size={16} aria-hidden="true" />
            Documentation
          </Link>
          <Link href="/docs" onClick={close} className={`${buttonStyles('secondary')} mt-2`}>
            Read the docs
          </Link>
        </nav>
      )}
    </>
  );
}
