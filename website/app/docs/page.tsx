import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Database, Key, Puzzle, Shield, Terminal, type LucideIcon } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CopyButton from '../components/CopyButton';
import CommandDirectory from './CommandDirectory';

export const metadata: Metadata = {
  title: 'Documentation',
  description:
    'Install, configure, and extend Losna CLI: quickstart, API keys, the read-only guard, every slash command, skills and plugins, SQLite memory and diagnostics.',
};

const WINDOWS_INSTALL = 'irm https://raw.githubusercontent.com/snui1s/losna-cli/main/install.ps1 | iex';
const UNIX_INSTALL = 'curl -sSL https://raw.githubusercontent.com/snui1s/losna-cli/main/install.sh | bash';

const sections = [
  { id: 'quickstart', label: 'Quickstart and install' },
  { id: 'setup', label: 'API configuration (BYOK)' },
  { id: 'readonly-guide', label: 'Read-only safety guard' },
  { id: 'commands', label: 'Slash commands' },
  { id: 'plugins', label: 'Plugins and skills' },
  { id: 'architecture', label: 'SQLite memory' },
  { id: 'diagnostics', label: 'Logging and diagnostics' },
];

const inline = 'rounded-sm bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.9em] text-text-primary';
const body = 'mb-4 leading-relaxed text-text-muted';
const block = 'overflow-x-auto rounded-lg bg-term p-4 font-mono text-sm text-term-ink';

function SectionTitle({ Icon, tone, children }: { Icon: LucideIcon; tone: string; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 text-[1.7rem]">
      <Icon size={22} className={tone} aria-hidden="true" />
      {children}
    </h2>
  );
}

function InstallLine({ label, command }: { label: string; command: string }) {
  return (
    <div className="mb-5">
      <h3 className="mb-2 font-sans text-sm font-medium text-text-muted">{label}</h3>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-term p-3 pl-4">
        <code className="min-w-0 overflow-x-auto whitespace-nowrap text-sm text-term-ink">{command}</code>
        <CopyButton text={command} label={`${label} install command`} />
      </div>
    </div>
  );
}

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <div className="mx-auto grid max-w-320 grid-cols-1 gap-10 px-4 pb-20 pt-28 tablet:px-8 wide:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden h-fit flex-col gap-6 wide:sticky wide:top-24 wide:flex">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-accent-text"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to overview
          </Link>

          <nav aria-label="On this page" className="flex flex-col gap-1">
            <h2 className="mb-1 font-sans text-xs font-medium uppercase tracking-wider text-text-muted">On this page</h2>
            {sections.map((item, index) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="flex min-h-11 items-center rounded-md px-3 text-sm text-text-muted transition-colors duration-fast hover:bg-surface-sunken hover:text-text-primary"
              >
                {index + 1}. {item.label}
              </a>
            ))}
          </nav>

          <div className="border-t border-border-subtle pt-4 text-sm text-text-muted">
            <p className="mb-1.5 flex items-center gap-1.5 font-medium text-accent-text">
              <Key size={14} aria-hidden="true" /> BYOK privacy
            </p>
            Keys are saved only to <code className={inline}>~/.losnarc</code> on your disk. There is no server relay.
          </div>
        </aside>

        <main className="min-w-0 max-w-220">
          <header className="mb-10">
            <h1 className="mb-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] tracking-[-0.03em]">Documentation</h1>
            <p className="text-lg leading-relaxed text-text-muted">
              Install, configure, talk to, and extend your terminal AI companion, with persistent memory and coding tools.
            </p>
          </header>

          <section id="quickstart" className="mb-14">
            <SectionTitle Icon={Terminal} tone="text-text-muted">
              1. Quickstart and installation
            </SectionTitle>
            <p className={body}>
              Losna CLI installs into an isolated environment inside <code className={inline}>~/.losna/</code>. No
              system Python packages are changed.
            </p>
            <div className="mb-5 border-l-2 border-border-subtle pl-4">
              <h3 className="mb-2 font-sans text-sm font-medium">Prerequisites</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
                <li>Git installed and on your PATH</li>
                <li>Python 3.10 or newer</li>
              </ul>
            </div>
            <InstallLine label="Windows (PowerShell)" command={WINDOWS_INSTALL} />
            <InstallLine label="macOS / Linux (Bash)" command={UNIX_INSTALL} />
            <p className="text-sm text-text-muted">
              When the script finishes, restart your terminal and run <code className={inline}>losna</code>. To update
              later, run the same command again.
            </p>
          </section>

          <section id="setup" className="mb-14">
            <SectionTitle Icon={Key} tone="text-text-muted">
              2. API configuration (BYOK)
            </SectionTitle>
            <p className={body}>
              On first launch, Losna CLI asks for your API keys and saves them to <code className={inline}>~/.losnarc</code>.
              Change a key later with <code className={inline}>/key</code> or <code className={inline}>/key tavily</code>.
            </p>
            <div className="grid gap-4 tablet:grid-cols-2">
              <div className="border-t border-border-subtle pt-4">
                <h3 className="mb-2 font-sans text-base font-medium text-accent-text">OpenRouter API key (required)</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  Gives you access to DeepSeek, Claude, GPT and Gemini models with no token markup.
                </p>
              </div>
              <div className="border-t border-border-subtle pt-4">
                <h3 className="mb-2 font-sans text-base font-medium">Tavily API key (optional)</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  Enables live web search for online lookups and documentation checks.
                </p>
              </div>
            </div>
          </section>

          <section id="readonly-guide" className="mb-14">
            <SectionTitle Icon={Shield} tone="text-text-muted">
              3. Read-only safety guard
            </SectionTitle>
            <p className={body}>
              When auditing sensitive or production repositories, turn on Read-Only mode with{' '}
              <code className={inline}>/readonly</code>.
            </p>
            <div className="border-l-2 border-status-bad pl-5 text-sm leading-relaxed text-text-primary">
              <h3 className="mb-2 font-sans text-base font-medium text-status-bad">How the guard works</h3>
              <ol className="list-decimal space-y-1.5 pl-5 text-text-muted">
                <li>
                  <strong className="font-medium text-text-primary">Schema filter:</strong> tools that modify files are removed
                  from the schema the model sees.
                </li>
                <li>
                  <strong className="font-medium text-text-primary">Runtime gate:</strong> any attempt to change files or run
                  arbitrary shell commands is blocked.
                </li>
                <li>
                  <strong className="font-medium text-text-primary">Interactive confirmation:</strong> in normal mode,
                  destructive commands pause for a <code className={inline}>(y/n)</code> answer.
                </li>
              </ol>
            </div>
          </section>

          <section id="commands" className="mb-14 scroll-mt-24">
            <SectionTitle Icon={Terminal} tone="text-text-muted">
              4. Slash commands
            </SectionTitle>
            <CommandDirectory />
          </section>

          <section id="plugins" className="mb-14">
            <SectionTitle Icon={Puzzle} tone="text-text-muted">
              5. Plugins and skills
            </SectionTitle>
            <p className={body}>
              A skill is a folder with instructions in <code className={inline}>SKILL.md</code>. Losna ships five
              built-in skills. Add your own in <code className={inline}>./skills/&lt;skill-name&gt;/</code> (a project
              skill overrides a built-in one with the same name) or install them from GitHub:
            </p>
            <pre className={block}>
              {`# Install every skill from a repository:
losna > /plugin add https://github.com/snui1s/losna-plugins
# Or install one skill only:
losna > /plugin add https://github.com/snui1s/losna-plugins --skill security-auditor`}
            </pre>
          </section>

          <section id="architecture" className="mb-14">
            <SectionTitle Icon={Database} tone="text-text-muted">
              6. SQLite memory
            </SectionTitle>
            <p className={body}>
              Chat history, compaction state and pinned rules live in a local SQLite file,{' '}
              <code className={inline}>~/.losna/agent_data.db</code> (override with{' '}
              <code className={inline}>LOSNA_DB_PATH</code>).
            </p>
            <div className="grid gap-6 border-t border-border-subtle pt-5 tablet:grid-cols-2">
              <div>
                <h3 className="mb-1.5 font-sans text-base font-medium">Auto-compaction</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  Older turns are summarized when the history grows, and durable facts are saved with compact vector
                  embeddings. New facts are embedded in one batch and checked for duplicates.
                </p>
              </div>
              <div>
                <h3 className="mb-1.5 font-sans text-base font-medium">Core memory pinning</h3>
                <p className="text-sm leading-relaxed text-text-muted">
                  <code className={inline}>/pin &lt;fact&gt;</code> stores a fact that is injected into every future
                  conversation turn.
                </p>
              </div>
            </div>
          </section>

          <section id="diagnostics" className="mb-14">
            <SectionTitle Icon={AlertTriangle} tone="text-text-muted">
              7. Logging and diagnostics
            </SectionTitle>
            <p className={body}>
              Losna writes rotating logs so you can see what happened when the agent stalls, times out, or hits an
              uncaught error.
            </p>
            <ul className="mb-5 space-y-3 border-t border-border-subtle pt-5 text-sm leading-relaxed text-text-muted">
              <li>
                <strong className="font-medium text-text-primary">Location:</strong> <code className={inline}>~/.losna/logs/losna.log</code>
                , or the path in <code className={inline}>LOSNA_LOG_FILE</code>.
              </li>
              <li>
                <strong className="font-medium text-text-primary">Disk protection:</strong> a rotating handler keeps files at 5 MB,
                with up to 5 backups.
              </li>
              <li>
                <strong className="font-medium text-text-primary">Stream hang detection:</strong> inactivity timeouts set with{' '}
                <code className={inline}>/timeout &lt;seconds&gt;</code> are logged.
              </li>
              <li>
                <strong className="font-medium text-text-primary">Gateway check:</strong> if the first token takes over 20 seconds,
                a background connectivity test separates local network problems from upstream slowness.
              </li>
              <li>
                <strong className="font-medium text-text-primary">Crash hooks:</strong> uncaught exceptions are captured with full
                tracebacks.
              </li>
            </ul>
            <pre className={block}>
              {`# Inspect recent logs or errors at any time:
losna > /logs errors      # errors and tracebacks only
losna > /logs tail 50     # last 50 log lines
losna > /logs path        # absolute log path
losna > /logs clear       # reset the active log file
losna > /timeout 90       # set the API timeout to 90 seconds`}
            </pre>
          </section>
        </main>
      </div>
      <Footer />
    </>
  );
}
