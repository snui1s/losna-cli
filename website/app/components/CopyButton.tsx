'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { buttonStyles } from './ui/buttonStyles';

type Props = {
  text: string;
  /** Show the word next to the icon (the install box); otherwise icon only. */
  withLabel?: boolean;
  label?: string;
  /** The hero install box uses the single primary action; everywhere else stays secondary. */
  variant?: 'primary' | 'secondary';
};

export default function CopyButton({ text, withLabel = false, label = 'command', variant = 'secondary' }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2200);
  }

  const copied = state === 'copied';
  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
        className={`${buttonStyles(variant)} shrink-0 ${withLabel ? '' : 'min-w-11 px-0'} ${copied ? 'text-status-ok border-status-ok/50' : ''}`}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {withLabel && <span>{copied ? 'Copied' : 'Copy'}</span>}
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied to clipboard' : state === 'failed' ? 'Copy failed. Select the text and copy it manually.' : ''}
      </span>
    </>
  );
}
