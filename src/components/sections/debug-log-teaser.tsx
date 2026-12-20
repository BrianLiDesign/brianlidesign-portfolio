import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { debugLogEntries } from "@/content/debug-log";
import { routes } from "@/lib/routes";

const entry = debugLogEntries.find(({ slug }) => slug === "keres-event-ordering");
const steps = [
  ["Failure", "Clearing an intercepted drone first could erase a breach from the run log."],
  ["Decision", "Record the breach first so the interception can’t erase it."],
  ["Test", "Simulate both contacts in one step and check that the breach still counts."],
];

export function DebugLogTeaser() {
  if (!entry) return null;
  return (
    <section className="debug-log-section" id="debug-log" aria-labelledby="debug-question">
      <div className="debug-log-section__copy">
        <p className="section-label">Debug log / {entry.label}</p>
        <h2 id="debug-question">When two events happen at once, which counts first?</h2>
        <p>In KERES, a drone can reach the protected asset in the same simulation step that it gets intercepted.</p>
      </div>
      <div>
        <dl className="folio-decision">
          {steps.map(([label, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <Link className="debug-card__link" href={`${routes.debugLog}#${entry.slug}`}>
          Read the full entry <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
