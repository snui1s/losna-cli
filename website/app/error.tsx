'use client';

import { buttonStyles } from './components/ui/buttonStyles';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-160 place-content-center gap-4 px-4">
      <h1 className="text-[clamp(1.75rem,5vw,2.5rem)]">Something went wrong</h1>
      <p role="alert" className="text-text-muted">
        The page failed to load. Try again, and if it keeps happening, open an issue on GitHub.
      </p>
      <div className="flex gap-3">
        <button type="button" onClick={reset} className={buttonStyles('primary')}>
          Try again
        </button>
        <a href="https://github.com/snui1s/losna-cli/issues" className={buttonStyles('secondary')}>
          Report an issue
        </a>
      </div>
    </main>
  );
}
