'use client';

import { useId, useState } from 'react';
import CopyButton from './CopyButton';
import { buttonStyles } from './ui/buttonStyles';

const INSTALL = {
  win: {
    label: 'Windows',
    command: 'irm https://raw.githubusercontent.com/snui1s/losna-cli/main/install.ps1 | iex',
  },
  unix: {
    label: 'macOS / Linux',
    command: 'curl -sSL https://raw.githubusercontent.com/snui1s/losna-cli/main/install.sh | bash',
  },
} as const;

type Os = keyof typeof INSTALL;

/** Install command with an OS switch. The copy button is the page's one primary action. */
export default function InstallBox() {
  const [os, setOs] = useState<Os>('win');
  const panelId = useId();
  const current = INSTALL[os];

  return (
    <div>
      <div role="tablist" aria-label="Operating system" className="mb-2 flex gap-1.5">
        {(Object.keys(INSTALL) as Os[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${panelId}-${key}`}
            aria-selected={os === key}
            aria-controls={panelId}
            onClick={() => setOs(key)}
            className={buttonStyles(os === key ? 'chip-active' : 'chip')}
          >
            {INSTALL[key].label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${panelId}-${os}`}
        className="flex items-stretch border border-border-subtle bg-surface-sunken"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto whitespace-nowrap px-4 py-3 font-mono text-sm">
          <span aria-hidden="true" className="select-none text-accent-text">
            $
          </span>
          <code className="select-all">{current.command}</code>
        </div>
        <CopyButton text={current.command} withLabel label="install command" variant="primary" />
      </div>
    </div>
  );
}
