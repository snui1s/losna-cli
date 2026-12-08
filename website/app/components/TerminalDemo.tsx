'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Database, FileCode, MessageSquare, Search, Shield, type LucideIcon } from 'lucide-react';
import { buttonStyles } from './ui/buttonStyles';

type Scenario = {
  id: string;
  label: string;
  Icon: LucideIcon;
  prompt: string;
  readOnly?: boolean;
  output: ReactNode;
};

const code = 'text-term-hi';
const pre = 'overflow-x-auto rounded-sm bg-term-bar p-3 text-sm text-term-ok';
const note = (tone: string) => `border-l-[3px] px-3.5 py-2.5 text-sm leading-normal ${tone}`;

const scenarios: Scenario[] = [
  {
    id: 'chat',
    label: 'Marathon chat',
    Icon: MessageSquare,
    prompt: 'Looking back at our architecture discussion earlier, which approach makes the most sense?',
    output: (
      <>
        <p className="text-sm text-term-muted">
          [Session: architecture-review / Turn #28 / Auto-compaction active / OpenRouter cache hit (92% savings)]
        </p>
        <p className="leading-relaxed">
          Based on our trade-off analysis over the past 20 turns, here is the clear recommendation:
        </p>
        <p className={note('border-term-accent bg-term-accent/10 text-term-accent')}>
          <strong>1. Option A (clean monolith):</strong> best fit right now. A 3-person team, no distributed
          transaction overhead, and it ships weeks earlier.
          <br />
          <strong>2. Option B (microservices):</strong> revisit in Q3 after traffic crosses 50k req/s.
        </p>
        <p className="text-sm text-term-ok">Context from hours ago is intact, with no memory drift or token blowup.</p>
      </>
    ),
  },
  {
    id: 'memory',
    label: '/pin and memory',
    Icon: Database,
    prompt: '/pin Always use Python async/await, enforce strict type hints, and keep explanations concise.',
    output: (
      <>
        <p className="font-medium text-term-accent">[Pinned to core memory]</p>
        <p>
          Saved the rule to your SQLite database (<code className={code}>~/.losna/agent_data.db</code>):
        </p>
        <pre className={pre}>
          {`INSERT INTO pinned_memory (fact, created_at)
VALUES ("Prefers Python async/await, strict type hints, concise explanations", 1774338000);`}
        </pre>
        <p className="text-sm text-term-muted">
          The rule is stored permanently and injected into every future session, even after the terminal restarts.
        </p>
      </>
    ),
  },
  {
    id: 'code',
    label: 'Codes on demand',
    Icon: FileCode,
    prompt: "Great, let's build it. Generate scripts/fetch_metrics.py based on our discussion and run pytest.",
    output: (
      <>
        <p className="text-term-muted">
          Tool call: <code className={code}>write_to_file(&quot;scripts/fetch_metrics.py&quot;)</code>
        </p>
        <p className={note('border-term-ok bg-term-ok/10 text-term-ok')}>
          Created <strong>scripts/fetch_metrics.py</strong> (follows the pinned async/await and type hint rules)
        </p>
        <p className="text-term-muted">
          Tool call: <code className={code}>execute_shell_command(&quot;pytest tests/test_metrics.py&quot;)</code>
        </p>
        <pre className={pre}>
          {`tests/test_metrics.py .... [100%]
===================== 4 passed in 0.42s =====================`}
        </pre>
        <p className="text-sm">Done. The script is generated and the whole suite passes.</p>
      </>
    ),
  },
  {
    id: 'readonly',
    label: '/readonly guard',
    Icon: Shield,
    prompt: '/readonly',
    readOnly: true,
    output: (
      <>
        <p>
          <span className="font-medium text-term-accent">[READ-ONLY ACTIVE]</span>{' '}
          <span className="text-term-muted">Schema and runtime safety locks engaged</span>
        </p>
        <p className="text-term-muted">&gt; You: &quot;Can you modify this configuration directly?&quot;</p>
        <p className={note('border-term-bad bg-term-bad/10 text-term-bad')}>
          <strong>Safety intercept:</strong> file-modifying tools and shell execution are disabled. You can explore,
          discuss and inspect code without accidental edits.
        </p>
        <p>Ready to analyze the architecture and suggest non-destructive diffs.</p>
      </>
    ),
  },
  {
    id: 'search',
    label: '/search and web',
    Icon: Search,
    prompt: '/search "OpenRouter prompt caching latency and pricing 2026"',
    output: (
      <>
        <p className="text-term-muted">Querying live documentation through the Tavily Search API...</p>
        <p className="text-term-muted">Trafilatura parsed a clean Markdown page (ads and banners stripped).</p>
        <p className="leading-normal text-term-hi">
          <strong>Key finding:</strong> OpenRouter prefix caching discounts reach up to 90% for Anthropic and DeepSeek
          models, keeping long terminal conversations fast (under 1s to first token) and cheap.
        </p>
      </>
    ),
  },
];

export default function TerminalDemo() {
  const [activeId, setActiveId] = useState(scenarios[0].id);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = scenarios.find((item) => item.id === activeId) ?? scenarios[0];

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = scenarios.length - 1;
    const target =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null;
    if (target === null) return;
    event.preventDefault();
    setActiveId(scenarios[target].id);
    tabRefs.current[target]?.focus();
  }

  return (
    <div id="terminal" className="min-w-0">
      <div className="overflow-hidden rounded-lg border border-border-subtle bg-term">
        <div className="flex flex-col gap-3 border-b border-white/10 bg-term-bar px-4 py-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-dot-red" />
              <span className="size-2.5 rounded-full bg-dot-yellow" />
              <span className="size-2.5 rounded-full bg-dot-green" />
            </span>
            <span className="font-mono text-xs text-term-muted">losna ~ session: deep-chat [deepseek-v3]</span>
          </div>

          <div role="tablist" aria-label="Demo scenarios" className="flex flex-wrap gap-1.5">
            {scenarios.map((item, index) => {
              const selected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(item.id)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={`${buttonStyles(selected ? 'term-chip-active' : 'term-chip')} shrink-0 font-mono text-xs`}
                >
                  <item.Icon size={14} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${active.id}`}
          tabIndex={0}
          className="min-h-64 bg-term p-5 font-mono text-sm leading-relaxed text-term-ink tablet:p-6"
        >
          <p className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-medium text-term-accent">losna</span>
            <span aria-hidden="true" className="text-term-muted">
              &gt;
            </span>
            <span className="font-medium text-term-hi">{active.prompt}</span>
            <span aria-hidden="true" className="inline-block h-4 w-2 bg-term-accent motion-safe:animate-pulse" />
          </p>
          <div className="flex flex-col gap-2">{active.output}</div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 bg-term-bar px-4 py-2 font-mono text-xs text-term-muted tablet:flex-row tablet:items-center tablet:justify-between">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span>
              SQLite: <strong className="text-term-ok">agent_data.db</strong>
            </span>
            <span>
              Logs: <strong className="text-term-muted">~/.losna/logs/losna.log</strong>
            </span>
            <span>
              Mode:{' '}
              <strong className={active.readOnly ? 'text-term-bad' : 'text-term-accent'}>
                {active.readOnly ? 'READ-ONLY' : 'AUDIT-MODE'}
              </strong>
            </span>
          </div>
          <span>
            Type <strong>/help</strong> for all 30+ commands
          </span>
        </div>
      </div>
    </div>
  );
}
