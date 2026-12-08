import Link from 'next/link';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BentoGrid from './components/BentoGrid';
import Benchmarks from './components/Benchmarks';
import Footer from './components/Footer';
import { DISPLAY_VERSION } from './lib/version';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <BentoGrid />
        <Benchmarks />

        <section className="border-t border-border-subtle">
          <div className="mx-auto max-w-300 px-4 pb-28 pt-24 tablet:px-8">
            <p className="max-w-240 text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-muted">
              Install it once.
              <br />
              <span className="text-text-primary">Talk for an afternoon.</span>
            </p>
            <p className="mt-10 flex flex-wrap items-center gap-x-5 font-mono text-sm text-text-muted">
              <span>Current release {DISPLAY_VERSION}</span>
              <Link
                href="/docs"
                className="inline-flex min-h-11 items-center border-b border-text-muted text-text-primary transition-colors duration-fast ease-out-soft hover:border-accent-text hover:text-accent-text"
              >
                Docs
              </Link>
              <a
                href="https://github.com/snui1s/losna-cli"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border-b border-text-muted text-text-primary transition-colors duration-fast ease-out-soft hover:border-accent-text hover:text-accent-text"
              >
                Source on GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
