import { Check, X } from 'lucide-react';

const comparisons = [
  {
    feature: 'Memory',
    losna: 'Local SQLite in ~/.losna, plus /pin rules that never expire',
    others: 'Ephemeral, or gone when the terminal closes',
  },
  {
    feature: 'Long context',
    losna: 'Auto-compaction: multi-turn summary and fact extraction',
    others: 'Overflows or forgets after about 15 turns',
  },
  {
    feature: 'Price',
    losna: 'BYOK on OpenRouter, prefix caching up to 90% off',
    others: '$20-$40 a month, plus marked-up tokens',
  },
  {
    feature: 'Language',
    losna: 'Strict language matching, no Chinese bleed in Thai replies',
    others: 'Random thinking bleed, awkward translations',
  },
  {
    feature: 'Tools',
    losna: 'Workspace tools plus a /readonly gate that removes the write tools',
    others: 'Chat only, or an unrestricted shell',
  },
  {
    feature: 'Diagnostics',
    losna: '5 MB rotating logs in ~/.losna/logs and a first-token ping test',
    others: 'Silent crashes with no local trace',
  },
  {
    feature: 'Extending',
    losna: 'Markdown skills in ./skills/ and a GitHub /plugin installer',
    others: 'Closed extension ecosystem',
  },
];

export default function Benchmarks() {
  return (
    <section id="compare" className="border-t border-border-subtle bg-surface-sunken">
      <div className="mx-auto max-w-300 px-4 py-20 tablet:px-8">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.08em] text-text-muted">02 / Compare</p>
        <h2 className="mb-10 max-w-160 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.02] tracking-[-0.03em]">
          Where an hours-long chat usually breaks
        </h2>

        <div className="relative overflow-x-auto">
          <table className="w-full min-w-170 border-collapse text-left text-sm">
            <caption className="sr-only">Losna CLI compared with typical cloud assistants, by capability</caption>
            <thead>
              <tr className="border-b border-text-muted/40 font-mono text-xs uppercase tracking-[0.08em] text-text-muted">
                <th scope="col" className="w-[16%] py-3 pr-6 font-medium">
                  Area
                </th>
                <th scope="col" className="w-[44%] py-3 pr-6 font-medium text-accent-text">
                  Losna CLI
                </th>
                <th scope="col" className="w-[40%] py-3 font-medium">
                  Typical assistants
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((item) => (
                <tr key={item.feature} className="border-b border-border-subtle">
                  <th scope="row" className="py-4 pr-6 align-top font-medium">
                    {item.feature}
                  </th>
                  <td className="py-4 pr-6 align-top">
                    <span className="flex items-start gap-2">
                      <Check size={15} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-accent-text" />
                      <span>
                        <span className="sr-only">Yes: </span>
                        {item.losna}
                      </span>
                    </span>
                  </td>
                  <td className="py-4 align-top text-text-muted">
                    <span className="flex items-start gap-2">
                      <X size={15} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0" />
                      <span>
                        <span className="sr-only">No: </span>
                        {item.others}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
