import Link from 'next/link';
import { DISPLAY_VERSION } from '../lib/version';

const linkStyle =
  'inline-flex min-h-11 items-center text-sm text-text-muted transition-colors duration-fast ease-out-soft hover:text-text-primary';

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle px-4 py-8 tablet:px-8">
      <div className="mx-auto flex max-w-300 flex-col gap-2 tablet:flex-row tablet:items-center tablet:justify-between">
        <p className="font-mono text-xs text-text-muted">
          losna-cli {DISPLAY_VERSION} / Apache 2.0 / no telemetry
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link href="/docs" className={linkStyle}>
            Docs
          </Link>
          <a href="https://github.com/snui1s/losna-cli" target="_blank" rel="noopener noreferrer" className={linkStyle}>
            GitHub
          </a>
          <a href="https://github.com/snui1s/losna-cli/releases" target="_blank" rel="noopener noreferrer" className={linkStyle}>
            Releases
          </a>
          <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className={linkStyle}>
            OpenRouter
          </a>
        </nav>
      </div>
    </footer>
  );
}
