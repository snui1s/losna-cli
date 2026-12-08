import Link from 'next/link';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { buttonStyles } from './components/ui/buttonStyles';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto grid min-h-[70vh] max-w-160 place-content-center gap-4 px-4 pt-28">
        <p className="font-mono text-sm text-accent-text">404</p>
        <h1 className="text-[clamp(1.75rem,5vw,2.5rem)]">This page does not exist</h1>
        <p className="text-text-muted">The link may be old, or the page may have moved. Start from the overview or the docs.</p>
        <div className="mt-2 flex flex-col gap-3 tablet:flex-row">
          <Link href="/" className={buttonStyles('primary')}>
            Back to overview
          </Link>
          <Link href="/docs" className={buttonStyles('secondary')}>
            Read the docs
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
