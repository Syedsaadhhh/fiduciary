import { useRef, useState } from "react";
import { ArrowDownToLine, ArrowRight, Check, FileCheck2, LockKeyhole, RotateCcw } from "lucide-react";
import type { EvidenceFinding } from "../core/types";
import { currentFirebaseReadiness } from "../firebase/config";
import { firebasePipelineTransport } from "../firebase/pipeline-transport";
import { LocalPayloadDraft } from "../privacy/local-payload";
import type { PayloadPreview } from "../privacy/local-payload";
import { FixturePipeline, type InferenceReceipt, type PipelineOutcome } from "../pipeline/session";
import { stageInstructions, type PipelineStage } from "../pipeline/contracts";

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

function pipelineError(error: unknown): string {
  const code: unknown = error instanceof Error ? Reflect.get(error, "code") : null;
  if (typeof code === "string" && code.startsWith("ai/")) {
    if (code.includes("fetch") || code.includes("error")) return "Firebase could not complete this request. Check connectivity, API availability and the project's quota. No further request was sent.";
    return "Firebase rejected this request. Check App Check and AI Logic setup. No result was accepted.";
  }
  // Own validation errors contain no SDK payloads, tokens or service URLs.
  if (error instanceof Error && !error.message.includes("http") && error.message.length < 300) return error.message;
  return "The run could not complete. No unverified output was accepted. Check Firebase configuration and try again.";
}

function downloadReceipt(receipt: InferenceReceipt) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = "fiduciary-inference-receipt.json"; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sourceLabel(source: string | null): string {
  if (source === "in_cloud") return "Cloud";
  if (source === "on_device") return "On-device";
  return "Source unconfirmed";
}

function ReceiptPanel({ receipt }: { readonly receipt: InferenceReceipt | null }) {
  if (!receipt) return null;
  return <section className="inference-receipt" aria-labelledby="receipt-heading"><div className="payload-workbench-heading"><div><span className="eyebrow">OBSERVED PROCESSING</span><h3 id="receipt-heading">Inference receipt</h3><p>Metadata only. No transcript, replacement map, guesses or generated findings.</p></div><button className="button secondary" onClick={() => downloadReceipt(receipt)}><ArrowDownToLine /> Export inference receipt</button></div>
    <dl className="receipt-summary"><div><dt>Outcome</dt><dd>{receipt.outcome}</dd></div><div><dt>Dispatched requests</dt><dd>{receipt.requests.length}</dd></div><div><dt>Source-matched findings</dt><dd>{receipt.sourceMatchedFindings}</dd></div></dl>
    <ol className="inference-requests">{receipt.requests.map((request, index) => <li key={`${request.stage}-${index}`}><strong>{request.stage === "probe" ? "Adversarial probe" : "Evidence generation"}</strong><span>{sourceLabel(request.inferenceSource)} · {request.status} · {request.durationMs.toLocaleString("en")} ms</span><code>Payload SHA-256: {request.payloadSha256}</code></li>)}</ol>
    <p className="fine-print">Curated fixture masking; raw on-device processing is unverified. This limited probe does not establish anonymity. Quote matching covers wording and coordinates; human review is required.</p></section>;
}

export function PayloadWorkbench({ onFindings }: { readonly onFindings: (findings: EvidenceFinding[]) => void }) {
  const [draft, setDraft] = useState<LocalPayloadDraft | null>(null);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<PayloadPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestSequence = useRef(0);
  const pipeline = useRef<FixturePipeline | null>(null);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState<PipelineStage | null>(null);
  const [outcome, setOutcome] = useState<PipelineOutcome | null>(null);
  const [receipt, setReceipt] = useState<InferenceReceipt | null>(null);
  const [generalized, setGeneralized] = useState(false);
  const configured = currentFirebaseReadiness().status === "ready";
  const pendingLabel = stage === "probe" ? "Running cloud probe…" : "Generating evidence…";
  const runLabel = running ? pendingLabel : "Run AI analysis";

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
    pipeline.current = new FixturePipeline(current, firebasePipelineTransport);
    setOutcome(null); setReceipt(null); setGeneralized(false);
    void checkDraft(current);
  }

  function edit(value: string) {
    if (!draft) return;
    try { draft.edit(value); requestSequence.current += 1; setBusy(false); setText(value); setPreview(null); setOutcome(null); setError(""); }
    catch { setError("The sample payload editing limit is 20,000 characters."); }
  }

  function approve() {
    if (!draft || !preview) return;
    try { draft.approve(preview.sha256, preview.revision); void checkDraft(draft); }
    catch { setError("Approval requires a current preview with no fixture-policy issues. Check it again."); }
  }

  async function run() {
    if (!pipeline.current || running) return;
    setRunning(true); setError(""); setOutcome(null);
    try { setOutcome(await pipeline.current.run(setStage)); }
    catch (failure) { setError(pipelineError(failure)); }
    finally { setReceipt(pipeline.current.receipt()); setRunning(false); setStage(null); }
  }

  function generalize() {
    if (!draft || generalized) return;
    try { draft.generalizeFixture(); setGeneralized(true); setOutcome(null); void checkDraft(draft); }
    catch (failure) { setError(pipelineError(failure)); }
  }

  return <section className="payload-workbench" aria-labelledby="payload-heading">
    <div className="payload-workbench-heading"><div><span className="eyebrow">SANITIZED SAMPLE · FIREBASE HYBRID INFERENCE</span><h3 id="payload-heading">Inspect the exact candidate payload.</h3><p>Deterministic replacements for this fictional fixture only. The private map stays in memory. Cloud access requires approval of these exact bytes; Nano is never replaced with a cloud call over raw testimony.</p></div>{draft && <button className="text-button" disabled={running} onClick={() => { requestSequence.current += 1; setBusy(false); setDraft(null); setPreview(null); setText(""); setError(""); setOutcome(null); setReceipt(null); pipeline.current = null; }}><RotateCcw /> Clear draft</button>}</div>
    {!draft ? <div className="prepare-payload"><FileCheck2 /><div><h4>Prepare a local preview</h4><p>Replace the sample’s curated identifiers and contextual terms, preserve its source coordinates, and inspect the result.</p></div><button className="button primary" disabled={busy} onClick={prepare}>Prepare local preview</button></div> : <>
      <label className="payload-editor-label" htmlFor="payload-text">Candidate JSON <span>Editable · approval clears on every edit</span></label>
      <textarea id="payload-text" className="payload-editor" value={text} disabled={running} onChange={(event) => edit(event.target.value)} maxLength={20_000} spellCheck={false} aria-describedby="payload-limitations" />
      <PayloadReport preview={preview} busy={busy} />
      <div className="payload-actions"><button className="button secondary" disabled={busy || running} onClick={() => void checkDraft(draft)}>Check current payload</button><button className="button primary" disabled={busy || running || !preview || preview.issues.length > 0 || preview.approvedLocally} onClick={approve}>{preview?.approvedLocally ? "Exact preview approved locally" : "Approve this exact preview"}</button></div>
      {error && <p className="payload-error" role="alert">{error}</p>}
    </>}
    <div className="pipeline-run"><h4>{preview?.approvedLocally ? "Sanitized fictional sample approved." : "No cloud payload authorized."}</h4><p>Run sends the approved sample to the cloud probe. If the limited test finds no identifying clue, evidence generation prefers Nano and falls back through Firebase to the cloud. Original testimony and the private map are never included.</p>
      <details className="pipeline-instructions"><summary>Inspect fixed instructions sent with the sample</summary><h5>Cloud probe</h5><p>{stageInstructions.probe}</p><h5>Hybrid evidence generation</h5><p>{stageInstructions.evidence}</p></details>
      <div className="payload-actions"><button className="button primary" disabled={!configured || !preview?.approvedLocally || busy || running || outcome !== null} onClick={() => void run()}>{runLabel}<ArrowRight /></button>{running && <button className="button secondary" onClick={() => pipeline.current?.cancel()}>Stop further processing</button>}</div>
      {!configured && <p className="fine-print">Live inference needs Firebase and App Check configuration. The local sample remains available.</p>}
      <div role="status" aria-live="polite">{running && <p>{stage === "probe" ? "Testing the approved representation in the cloud. Evidence synthesis remains blocked." : "Probe returned no identifying concern under this test. Generating evidence via Firebase PREFER_ON_DEVICE."}</p>}
        {outcome?.status === "blocked" && <p className="payload-error">The probe raised {outcome.concerns} concern(s). Evidence synthesis was blocked. {generalized ? "The retry limit is reached; no further synthesis is authorized." : "You can apply one further local generalization, inspect it and approve again."}</p>}
        {outcome?.status === "complete" && <p className="probe-result success"><Check />{outcome.findings.length} Firebase finding(s) matched to local source wording and coordinates. Human review required.</p>}</div>
      {outcome?.status === "blocked" && !generalized && <button className="button secondary" onClick={generalize}>Generalize sample locally</button>}
      {outcome?.status === "complete" && <button className="button secondary" onClick={() => onFindings(outcome.findings)}>Review generated findings <ArrowRight /></button>}
      {error && !draft && <p className="payload-error" role="alert">{error}</p>}
    </div>
    <ReceiptPanel receipt={receipt} />
    <p id="payload-limitations" className="payload-limitations"><LockKeyhole />The fallback path is restricted to this bundled fictional sample. Curated replacements are not an AI sanitizer. Real deposition processing remains blocked until genuine on-device extraction is implemented and tested.</p>
  </section>;
}
