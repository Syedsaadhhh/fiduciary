import { useRef, useState } from "react";
import { Check, FileCheck2, LockKeyhole, RotateCcw } from "lucide-react";
import { LocalPayloadDraft } from "../privacy/local-payload";
import type { PayloadPreview } from "../privacy/local-payload";

function PayloadReport({ preview, busy }: { readonly preview: PayloadPreview | null; readonly busy: boolean }) {
  if (busy) return <div className="payload-checks" role="status">Checking the exact payload…</div>;
  if (!preview) return <div className="payload-checks" role="status"><span className="check-state blocked">Draft edited. Check it again before approval.</span></div>;
  return <>
    <div className="payload-checks" role="status"><span className={`check-state ${preview.issues.length ? "blocked" : ""}`}><Check />{preview.issues.length ? "Fixture policy blocks approval" : "Fixture policy checks clear"}</span><span>{preview.bytes.toLocaleString("en")} UTF-8 bytes <span className="dot-separator">·</span> Revision {preview.revision}</span></div>
    <div className="payload-hash"><span>SHA-256 · EXACT CANDIDATE</span><code>{preview.sha256}</code></div>
    <p className="initial-changes-label">Initial fixture replacements</p>
    <div className="replacement-summary" aria-label="Initial fixture replacement counts">{preview.changes.filter((change) => change.occurrences > 0).map((change) => <span key={change.placeholder}>{change.placeholder}<strong>{change.occurrences}</strong></span>)}</div>
    {preview.issues.length > 0 && <ul className="payload-issues">{preview.issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
  </>;
}

export function PayloadWorkbench() {
  const [draft, setDraft] = useState<LocalPayloadDraft | null>(null);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<PayloadPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestSequence = useRef(0);

  async function checkDraft(current: LocalPayloadDraft) {
    const sequence = ++requestSequence.current;
    setBusy(true);
    setError("");
    try {
      const checked = await current.preview();
      if (sequence !== requestSequence.current) return;
      setPreview(checked);
      setText(checked.text);
    } catch { if (sequence === requestSequence.current) setError("The draft could not be checked. If you edited it, check the current text again."); }
    finally { if (sequence === requestSequence.current) setBusy(false); }
  }

  function prepare() {
    const current = new LocalPayloadDraft();
    setDraft(current);
    void checkDraft(current);
  }

  function edit(value: string) {
    if (!draft) return;
    try { draft.edit(value); requestSequence.current += 1; setBusy(false); setText(value); setPreview(null); setError(""); }
    catch { setError("The sample payload editing limit is 20,000 characters."); }
  }

  function approve() {
    if (!draft || !preview) return;
    try { draft.approve(preview.sha256, preview.revision); void checkDraft(draft); }
    catch { setError("Approval requires a current preview with no fixture-policy issues. Check it again."); }
  }

  return <section className="payload-workbench" aria-labelledby="payload-heading">
    <div className="payload-workbench-heading"><div><span className="eyebrow">LOCAL PIPELINE FOUNDATION</span><h3 id="payload-heading">Inspect the exact candidate payload.</h3><p>Deterministic replacements for this fixture only. The private replacement map stays in memory; nothing here is sent or saved.</p></div>{draft && <button className="text-button" onClick={() => { requestSequence.current += 1; setBusy(false); setDraft(null); setPreview(null); setText(""); setError(""); }}><RotateCcw /> Clear draft</button>}</div>
    {!draft ? <div className="prepare-payload"><FileCheck2 /><div><h4>Prepare a local preview</h4><p>Replace the sample’s curated identifiers and contextual terms, preserve its source coordinates, and inspect the result.</p></div><button className="button primary" disabled={busy} onClick={prepare}>Prepare local preview</button></div> : <>
      <label className="payload-editor-label" htmlFor="payload-text">Candidate JSON <span>Editable · approval clears on every edit</span></label>
      <textarea id="payload-text" className="payload-editor" value={text} onChange={(event) => edit(event.target.value)} maxLength={20_000} spellCheck={false} aria-describedby="payload-limitations" />
      <PayloadReport preview={preview} busy={busy} />
      <div className="payload-actions"><button className="button secondary" disabled={busy} onClick={() => void checkDraft(draft)}>Check current payload</button><button className="button primary" disabled={busy || !preview || preview.issues.length > 0 || preview.approvedLocally} onClick={approve}>{preview?.approvedLocally ? "Exact preview approved locally" : "Approve this exact preview"}</button></div>
      {error && <p className="payload-error" role="alert">{error}</p>}
    </>}
    <p id="payload-limitations" className="payload-limitations"><LockKeyhole />Fixture checks and local approval do not evaluate re-identification risk or permit cloud processing. The on-device pass, adversarial probe, live inference and receipt are still unavailable.</p>
  </section>;
}
