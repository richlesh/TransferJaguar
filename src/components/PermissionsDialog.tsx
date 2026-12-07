import { useEffect, useMemo, useRef, useState } from "react";
import type { ChmodApplyTo, ChmodItem, ChmodRequest, ChmodResult } from "../shared/types";

type BitState = "on" | "off" | "mixed";

// Permission bit masks, in display order.
const WHO = ["Owner", "Group", "Other"] as const;
const WHAT = [
  { label: "Read", shift: 2 },
  { label: "Write", shift: 1 },
  { label: "Execute", shift: 0 },
] as const;
const SPECIAL = [
  { label: "setuid", mask: 0o4000 },
  { label: "setgid", mask: 0o2000 },
  { label: "sticky", mask: 0o1000 },
] as const;

/** Mask for a grid cell: who 0=owner (<<6), 1=group (<<3), 2=other (<<0). */
function gridMask(who: number, shift: number): number {
  return (1 << shift) << ((2 - who) * 3);
}

const ALL_MASKS: number[] = [
  ...WHO.flatMap((_, w) => WHAT.map((x) => gridMask(w, x.shift))),
  ...SPECIAL.map((s) => s.mask),
];

type Bits = Record<number, BitState>;

/** Initial per-bit state across the selected items (mixed when they differ or
 *  when an item's current mode is unknown). */
function initialBits(items: ChmodItem[]): Bits {
  const out: Bits = {};
  for (const m of ALL_MASKS) {
    let on = 0;
    let off = 0;
    let unknown = false;
    for (const it of items) {
      if (it.mode == null) unknown = true;
      else if (it.mode & m) on++;
      else off++;
    }
    out[m] = unknown || (on > 0 && off > 0) ? "mixed" : on > 0 ? "on" : "off";
  }
  return out;
}

/** Octal text for the bits, or "" when any bit is mixed. */
function toOctal(bits: Bits): string {
  let mode = 0;
  for (const m of ALL_MASKS) {
    if (bits[m] === "mixed") return "";
    if (bits[m] === "on") mode |= m;
  }
  return mode.toString(8).padStart(mode > 0o777 ? 4 : 3, "0");
}

function symbolic(bits: Bits): string {
  const ch = (m: number, c: string) => (bits[m] === "mixed" ? "?" : bits[m] === "on" ? c : "-");
  let s = "";
  for (let w = 0; w < 3; w++) {
    s += ch(gridMask(w, 2), "r") + ch(gridMask(w, 1), "w") + ch(gridMask(w, 0), "x");
  }
  return s;
}

/** A checkbox that can show the indeterminate ("mixed") state. */
function TriCheck({ state, onChange, label }: { state: BitState; onChange: () => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = state === "mixed";
  }, [state]);
  return <input ref={ref} type="checkbox" aria-label={label} checked={state === "on"} onChange={onChange} />;
}

interface Props {
  /** Heading detail: a file name, or e.g. "3 items". */
  label: string;
  items: ChmodItem[];
  /** Runs the change (bound by the app to the local or remote side). */
  run: (req: Omit<ChmodRequest, "side" | "sessionId">) => Promise<ChmodResult>;
  /** Close; `refresh` is true when anything may have changed (re-list the pane). */
  onClose: (refresh: boolean) => void;
}

/** Unix-style permissions editor (owner/group/other × read/write/execute) with
 *  multi-selection (mixed bits), special bits, and recursive apply. */
export function PermissionsDialog({ label, items, run, onClose }: Props) {
  const initial = useMemo(() => initialBits(items), [items]);
  const [bits, setBits] = useState<Bits>(initial);
  const [octal, setOctal] = useState(() => toOctal(initial));
  const [showSpecial, setShowSpecial] = useState(() => SPECIAL.some((s) => initial[s.mask] !== "off"));
  const [recursive, setRecursive] = useState(false);
  const [applyTo, setApplyTo] = useState<ChmodApplyTo>("all");
  const [phase, setPhase] = useState<"edit" | "running" | "done">("edit");
  const [processed, setProcessed] = useState(0);
  const [result, setResult] = useState<ChmodResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const jobId = useRef(`chmod-${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const hasDirs = items.some((i) => i.isDirectory);

  useEffect(() => {
    return window.transferJaguar.onChmodProgress((p) => {
      if (p.jobId === jobId.current) setProcessed(p.done);
    });
  }, []);

  // Esc closes the dialog (not while a change is running; use Cancel for that).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "running") onClose(phase === "done");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, onClose]);

  const toggle = (mask: number) => {
    const cur = bits[mask];
    // Cycle: mixed → on → off (→ mixed again only if it started mixed).
    const next: BitState =
      cur === "mixed" ? "on" : cur === "on" ? "off" : initial[mask] === "mixed" ? "mixed" : "on";
    const updated = { ...bits, [mask]: next };
    setBits(updated);
    setOctal(toOctal(updated));
  };

  const onOctalChange = (text: string) => {
    setOctal(text);
    if (!/^[0-7]{3,4}$/.test(text)) return;
    const mode = parseInt(text, 8);
    const updated: Bits = {};
    for (const m of ALL_MASKS) updated[m] = mode & m ? "on" : "off";
    setBits(updated);
  };

  const apply = async () => {
    let setBitsMask = 0;
    let clearBitsMask = 0;
    for (const m of ALL_MASKS) {
      if (bits[m] === "on") setBitsMask |= m;
      else if (bits[m] === "off") clearBitsMask |= m;
    }
    setPhase("running");
    setProcessed(0);
    setError(null);
    try {
      const res = await run({
        jobId: jobId.current,
        items,
        setBits: setBitsMask,
        clearBits: clearBitsMask,
        recursive: hasDirs && recursive,
        applyTo: hasDirs && recursive ? applyTo : "all",
      });
      if (res.failed === 0 && !res.canceled) {
        onClose(true);
        return;
      }
      setResult(res);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Changing permissions failed.");
      setPhase("done");
    }
  };

  const octalValid = octal === "" || /^[0-7]{3,4}$/.test(octal);

  return (
    <div className="dialog-backdrop" onClick={() => phase !== "running" && onClose(phase === "done")}>
      <div className="dialog" style={{ width: 460 }} onClick={(e) => e.stopPropagation()}>
        <h3>Permissions: {label}</h3>

        {phase === "edit" && (
          <>
            <table className="perm-grid">
              <thead>
                <tr>
                  <th />
                  {WHO.map((w) => <th key={w}>{w}</th>)}
                </tr>
              </thead>
              <tbody>
                {WHAT.map((x) => (
                  <tr key={x.label}>
                    <td className="row-label">{x.label}</td>
                    {WHO.map((w, wi) => {
                      const mask = gridMask(wi, x.shift);
                      return (
                        <td key={w}>
                          <TriCheck state={bits[mask]} label={`${w} ${x.label}`} onChange={() => toggle(mask)} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="perm-mode">
              <span>Mode</span>
              <input
                value={octal}
                placeholder="mixed"
                maxLength={4}
                spellCheck={false}
                aria-label="Octal mode"
                aria-invalid={!octalValid}
                onChange={(e) => onOctalChange(e.target.value)}
              />
              <span className="perm-symbolic">{symbolic(bits)}</span>
            </div>

            <div className="check-row">
              <input
                id="perm-special"
                type="checkbox"
                checked={showSpecial}
                onChange={(e) => setShowSpecial(e.target.checked)}
              />
              <label htmlFor="perm-special">Special bits</label>
            </div>
            {showSpecial && (
              <div className="perm-special">
                {SPECIAL.map((s) => (
                  <label key={s.label}>
                    <TriCheck state={bits[s.mask]} label={s.label} onChange={() => toggle(s.mask)} />
                    {s.label}
                  </label>
                ))}
              </div>
            )}

            {hasDirs && (
              <div className="perm-recursive">
                <div className="check-row">
                  <input
                    id="perm-recursive"
                    type="checkbox"
                    checked={recursive}
                    onChange={(e) => setRecursive(e.target.checked)}
                  />
                  <label htmlFor="perm-recursive">Apply to contents of selected folders (recursive)</label>
                </div>
                {recursive && (
                  <div className="perm-apply-to">
                    <label><input type="radio" name="perm-apply" checked={applyTo === "all"} onChange={() => setApplyTo("all")} />Files and folders</label>
                    <label><input type="radio" name="perm-apply" checked={applyTo === "files"} onChange={() => setApplyTo("files")} />Files only</label>
                    <label><input type="radio" name="perm-apply" checked={applyTo === "dirs"} onChange={() => setApplyTo("dirs")} />Folders only</label>
                  </div>
                )}
              </div>
            )}

            <p className="field-hint">
              A dash in a box means the selected items differ; it is left unchanged unless you click it.
              Symbolic links are skipped.
            </p>

            <div className="dialog-actions">
              <button className="secondary" onClick={() => onClose(false)}>Cancel</button>
              <button onClick={() => void apply()} disabled={!octalValid}>Apply</button>
            </div>
          </>
        )}

        {phase === "running" && (
          <>
            <div className="perm-progress">Applying… {processed} {processed === 1 ? "item" : "items"} processed</div>
            <div className="dialog-actions">
              <button className="secondary" onClick={() => void window.transferJaguar.chmodCancel(jobId.current)}>
                Cancel
              </button>
            </div>
          </>
        )}

        {phase === "done" && (
          <>
            {error ? (
              <div className="error">{error}</div>
            ) : result ? (
              <>
                <div className="perm-progress">
                  {result.canceled ? "Canceled. " : ""}
                  Changed {result.changed} {result.changed === 1 ? "item" : "items"}
                  {result.failed > 0 ? `; ${result.failed} failed` : ""}.
                </div>
                {result.firstError && <div className="error">{result.firstError}</div>}
              </>
            ) : null}
            <div className="dialog-actions">
              <button onClick={() => onClose(true)}>Close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
