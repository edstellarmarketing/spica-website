import type { WordOp } from "@/api/practiceTests";
import { tr } from "@/i18n/tr";
import { trServer } from "@/i18n/serverText";

// The answer word by word against the sentence: words that match, are
// different, left out or added; for a typed sentence, whether each slip is
// small or changes the sentence and why; tips on full stops and capitals.
export function WordSlips({ ops, typed, tips }: { ops: WordOp[]; typed?: boolean; tips?: string[] }) {
  const wrong = ops.filter((o) => o.op !== "same");
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-relaxed">
        {ops.map((o, i) => (
          <span key={i} className="me-1">
            {o.op === "same" && <span className="text-ink">{o.word}</span>}
            {o.op === "sub" && (
              <>
                <span className="text-success font-semibold">{o.word}</span> <span className="text-error line-through text-xs">{o.said}</span>
              </>
            )}
            {o.op === "missing" && <span className="text-warning font-semibold underline decoration-dotted">{o.word}</span>}
            {o.op === "extra" && <span className="text-error italic text-xs">+{o.said}</span>}
          </span>
        ))}
      </p>
      {wrong.length > 0 ? (
        <ul className="text-xs flex flex-col gap-1">
          {wrong.slice(0, 8).map((o, i) => (
            <li key={i} className={o.important === false ? "text-muted" : "text-ink"}>
              <span className="font-semibold">
                {o.op === "sub"
                  ? typed
                    ? tr("You wrote “{{said}}” instead of “{{word}}”.", { said: o.said, word: o.word })
                    : tr("You said “{{said}}” instead of “{{word}}”.", { said: o.said, word: o.word })
                  : o.op === "missing"
                    ? tr("You left out “{{word}}”.", { word: o.word })
                    : tr("You added “{{said}}”.", { said: o.said })}
              </span>
              {o.why && <span className="block text-muted">{trServer(o.why)}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-success">{tr("Every word matched.")}</p>
      )}
      {!!tips?.length && (
        <ul className="text-xs flex flex-col gap-1 rounded-input bg-paper-warm/70 border border-rule px-3 py-2">
          {tips.map((t, i) => (
            <li key={i}>
              <span className="font-semibold text-navy-deep">{tr("Tip")}:</span> {trServer(t)}
            </li>
          ))}
        </ul>
      )}
      {typed ? (
        <p className="text-[11px] text-muted">{tr("A missing “a”, “an” or “the”, or a small typo, is a small slip; any other missing or different word changes the sentence. Full stops and capitals are tips only.")}</p>
      ) : (
        <p className="text-[11px] text-muted">{tr("Only different or missing words count here, never your accent.")}</p>
      )}
    </div>
  );
}
