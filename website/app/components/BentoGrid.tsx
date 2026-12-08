const inline = 'font-mono text-[0.92em] text-text-primary';

const columns = [
  {
    title: 'Answers in your language',
    body: (
      <>
        Strict language matching keeps Thai and English natural, and stops stray Chinese characters or thinking tokens
        from leaking into replies.
      </>
    ),
  },
  {
    title: 'Codes when you ask',
    body: (
      <>
        File edits and shell commands wait for a <code className={inline}>(y/n)</code>. Turn on{' '}
        <code className={inline}>/readonly</code> and the write tools disappear from the model entirely.
      </>
    ),
  },
  {
    title: 'Searches the web',
    body: (
      <>
        <code className={inline}>/search</code> queries Tavily. Trafilatura strips ads and popups, so clean Markdown goes
        straight into the conversation.
      </>
    ),
  },
];

/** Features: only cells that show real UI sit in surfaces; the rest is type and hairlines. */
export default function BentoGrid() {
  return (
    <section id="features" className="border-t border-border-subtle">
      <div className="mx-auto max-w-300 px-4 py-24 tablet:px-8">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.08em] text-text-muted">01 / Features</p>
        <h2 className="mb-14 max-w-180 text-[clamp(2rem,4.5vw,3.5rem)] leading-[1] tracking-[-0.03em]">
          Memory first. Tools when you ask for them.
        </h2>

        <div className="grid gap-4 wide:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
          <div className="min-w-0">
            <pre className="overflow-x-auto rounded-lg bg-term p-5 font-mono text-sm leading-relaxed text-term-ink">
              <span className="text-term-muted">you &gt; </span>
              <span className="text-term-hi">...turn 28 of the architecture review</span>
              {'\n'}
              <span className="text-term-muted">i Memory full. Triggering Compaction...</span>
              {'\n'}
              <span className="text-term-muted">i Archived 6 messages.</span>
              {'\n'}
              <span className="text-term-accent">i Memory: Saved 2, Superseded 1, Skipped 3 (Auto-Pinned 1)</span>
              {'\n\n'}
              <span className="text-term-muted">you &gt; </span>
              <span className="text-term-hi">/pins</span>
              {'\n'}
              <span className="text-term-muted">  1  </span>Prefers async/await and strict type hints
              {'\n'}
              <span className="text-term-muted">  2  </span>Keep answers short; reply in the language I write in
            </pre>
            <h3 className="mb-2 mt-5 text-2xl">The context window is not the limit</h3>
            <p className="max-w-150 leading-relaxed text-text-muted">
              Old turns are compacted into a summary and durable facts go into local SQLite (
              <code className={inline}>~/.losna/agent_data.db</code>). Pin a rule with <code className={inline}>/pin</code>{' '}
              and it comes back in every session.
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-lg bg-surface-elevated p-6">
            <p className="tabular font-display text-[clamp(3.5rem,8vw,5.5rem)] font-bold leading-none tracking-[-0.04em] text-accent-text">
              90%
            </p>
            <div>
              <h3 className="mb-2 mt-6 text-xl">Cheaper long chats</h3>
              <p className="text-sm leading-relaxed text-text-muted">
                The static prompt, project readme and pinned memory are prefix-cached on OpenRouter, up to 90% off those
                tokens. Direct billing, no markup.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-border-subtle pt-8 tablet:grid-cols-3 tablet:gap-8">
          {columns.map((item) => (
            <div key={item.title}>
              <h3 className="mb-2 text-lg">{item.title}</h3>
              <p className="text-sm leading-relaxed text-text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-6 border-t border-border-subtle pt-8 wide:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] wide:gap-14">
          <div>
            <h3 className="mb-2 text-lg">Context from a path, skills from GitHub</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              Mention a file and its code is injected into the prompt. Add skills as markdown in{' '}
              <code className={inline}>./skills/</code> or install them from a repository.
            </p>
          </div>
          <pre className="min-w-0 overflow-x-auto rounded-lg bg-surface-sunken p-5 font-mono text-sm leading-relaxed text-text-primary">
            <span className="text-text-muted">you &gt; </span>@src/agent/logger.py review the log rotation
            {'\n'}
            <span className="text-text-muted">i Attached context from @src/agent/logger.py</span>
            {'\n\n'}
            <span className="text-text-muted">you &gt; </span>/plugin add https://github.com/&lt;owner&gt;/&lt;skills-repo&gt;
            {'\n'}
            <span className="text-text-muted">i Installed the skills into ./skills/</span>
          </pre>
        </div>
      </div>
    </section>
  );
}
