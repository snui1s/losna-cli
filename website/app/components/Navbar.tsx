import Link from 'next/link';
import GithubIcon from './icons/GithubIcon';
import MoonMark from './icons/MoonMark';
import MobileMenu from './MobileMenu';

export const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#terminal', label: 'Try it' },
  { href: '/#compare', label: 'Compare' },
] as const;

const linkStyle =
  'inline-flex min-h-11 items-center px-2 text-sm text-text-muted transition-colors duration-fast ease-out-soft hover:text-text-primary';

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border-subtle bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-17 max-w-300 items-center justify-between px-4 tablet:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2.5">
          <MoonMark className="size-6 text-accent-text" />
          <span className="font-display text-xl font-bold tracking-tight">losna</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 tablet:flex">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className={linkStyle}>
              {item.label}
            </Link>
          ))}
          <Link href="/docs" className={`${linkStyle} font-medium text-text-primary`}>
            Docs
          </Link>
          <a
            href="https://github.com/snui1s/losna-cli"
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkStyle} gap-1.5`}
          >
            <GithubIcon size={15} />
            GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </nav>

        <MobileMenu links={NAV_LINKS} />
      </div>
    </header>
  );
}
