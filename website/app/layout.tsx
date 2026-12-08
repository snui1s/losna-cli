import type { Metadata } from 'next';
import { Bricolage_Grotesque, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Display: a grotesque with character. Body: a readable technical sans. Mono: data, commands, labels.
const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-heading', display: 'swap' });
const body = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-body', display: 'swap' });
const code = JetBrains_Mono({ subsets: ['latin'], variable: '--font-code', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Losna CLI | A terminal AI that remembers the whole conversation',
    template: '%s | Losna CLI',
  },
  description:
    'A terminal AI companion built for long conversations: persistent SQLite memory, prompt caching, and tools that code, search and review security when you ask. Bring your own OpenRouter key.',
  keywords: ['AI Terminal', 'CLI', 'Security Audit', 'OpenRouter', 'BYOK', 'DeepSeek', 'Claude', 'Code Review'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} ${code.variable}`}>
      <body className="bg-canvas font-sans text-text-primary">{children}</body>
    </html>
  );
}
