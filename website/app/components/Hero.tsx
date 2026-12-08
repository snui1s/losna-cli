import Link from 'next/link';
import InstallBox from './InstallBox';
import TerminalDemo from './TerminalDemo';
import { DISPLAY_VERSION } from '../lib/version';

/** Asymmetric hero: the pitch and the one primary action on the left, a live sandbox on the right. */
export default function Hero() {
  return (
    <section className="mx-auto grid max-w-300 grid-cols-1 gap-12 px-4 pb-20 pt-28 tablet:px-8 tablet:pt-32 wide:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] wide:items-center wide:gap-14">
      <div className="min-w-0">
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
          Terminal AI / {DISPLAY_VERSION} / bring your own key
        </p>

        <h1 className="mb-6 text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.95] tracking-[-0.03em]">
          It remembers the <span className="text-accent-text">whole conversation.</span>
        </h1>

        <p className="mb-9 max-w-120 text-lg leading-relaxed text-text-muted">
          Losna keeps an hours-long chat sharp with SQLite memory and automatic compaction. When you need code, it reads
          files, runs commands behind a confirm, and stays read-only on request.
        </p>

        <InstallBox />

        <p className="mt-3 text-sm text-text-muted">
          Installs into <code className="text-text-primary">~/.losna</code>. Needs Git and Python 3.10+. No account;
          your key stays on your disk.
        </p>

        <p className="mt-8 text-sm">
          <Link
            href="/docs"
            className="inline-flex min-h-11 items-center border-b border-text-muted text-text-primary transition-colors duration-fast ease-out-soft hover:border-accent-text hover:text-accent-text"
          >
            Read the command reference
          </Link>
        </p>
      </div>

      <TerminalDemo />
    </section>
  );
}
