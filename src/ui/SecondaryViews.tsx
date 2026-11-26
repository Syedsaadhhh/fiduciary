import { ArrowUpRight, Check, Circle, FileText, Laptop, LockKeyhole, Network, ShieldCheck } from "lucide-react";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import type { ReviewAction } from "../review/model";
import type { ReviewData } from "./ReviewWorkspace";
import { PayloadWorkbench } from "./PayloadWorkbench";

export function CoverageView({ data, onJump, dispatch }: { readonly data: ReviewData; readonly onJump: (id: string) => void; readonly dispatch: (action: ReviewAction) => void }) {
  return <section className="secondary-surface coverage-view" aria-labelledby="coverage-heading">
    <div className="secondary-heading"><span className="eyebrow">SOURCE COVERAGE</span><h2 id="coverage-heading">Keep the missing pieces in view.</h2><p>A citation is not a review. Cited lines may still be unreviewed; these counts overlap. Representation means a line is touched by a valid citation, not that every fact was captured.</p></div>
    <div className="coverage-summary"><div><strong>{data.coverage.representedLineCount}<small> / 10</small></strong><span>Lines cited by findings</span></div><div><strong>{data.coverage.unreviewedLineCount}<small> / 10</small></strong><span>Lines awaiting human review</span></div><div><strong>{data.coverage.reviewedUnrepresentedLineCount}</strong><span>Reviewed, outside findings</span></div></div>
    <div className="coverage-table-wrap"><table className="coverage-table"><caption className="sr-only">Citation and human review status for every source line</caption><thead><tr><th scope="col">Source</th><th scope="col">Testimony</th><th scope="col">Citation</th><th scope="col">Human review</th></tr></thead><tbody>{data.coverage.items.map((item) => <tr key={item.lineId}><td><button className="text-button coordinate-link" onClick={() => onJump(item.lineId)}>1:{item.line} <ArrowUpRight /></button></td><td>{syntheticDeposition.lines.find((line) => line.id === item.lineId)?.text}</td><td><span className={item.status === "represented" ? "cited-label" : "outside-label"}>{item.status === "represented" ? "Cited" : "Outside findings"}</span></td><td><button className="coverage-review" aria-pressed={item.reviewed} onClick={() => dispatch({ type: "toggle-line", id: item.lineId })} aria-label={`Mark page 1 line ${item.line} ${item.reviewed ? "unreviewed" : "reviewed"}`}>{item.reviewed ? <Check /> : <Circle />}{item.reviewed ? "Reviewed" : "Mark reviewed"}</button></td></tr>)}</tbody></table></div>
  </section>;
}

export function ProcessingView() {
  const steps = [
    { Icon: FileText, title: "Bundled synthetic transcript", detail: "The sample is read by this browser. No document upload.", status: "Available", ready: true },
    { Icon: Laptop, title: "On-device privacy pass", detail: "Firebase AI Logic on-device inference is not connected.", status: "Not connected", ready: false },
    { Icon: ShieldCheck, title: "Candidate payload & local approval", detail: "Prepare and inspect a fixture-only preview below. Approval cannot enable cloud processing.", status: "Local foundation", ready: false },
    { Icon: Network, title: "Cloud evidence analysis", detail: "Cloud processing stays blocked until the privacy pipeline exists.", status: "Blocked", ready: false },
  ];
  return <section className="secondary-surface processing-view" aria-labelledby="processing-heading">
    <div className="secondary-heading"><span className="eyebrow">PROCESSING BOUNDARY</span><h2 id="processing-heading">Know what leaves the page.</h2><p>This build runs a synthetic evidence-review workflow in your browser. The proposed findings are hand-authored. No AI inference has run.</p></div>
    <div className="processing-grid"><div className="processing-steps">{steps.map(({ Icon, title, detail, status, ready }, index) => <div className="processing-step" key={title}><span className={`step-icon ${ready ? "ready" : ""}`}><Icon /></span><div><span className="step-number">STEP {index + 1}</span><h3>{title}</h3><p>{detail}</p><span className={`processing-status ${ready ? "ready" : ""}`}>{status}</span></div></div>)}</div><aside className="payload-empty"><LockKeyhole /><span className="eyebrow">CLOUD PROCESSING</span><h3>No cloud payload authorized.</h3><p>The local candidate below can be reviewed without enabling a cloud request.</p><dl><div><dt>AI requests</dt><dd>0</dd></div><div><dt>Cloud authorization</dt><dd>Blocked</dd></div><div><dt>Inference receipt</dt><dd>Unavailable</dd></div></dl><button className="button secondary" disabled>Run AI analysis</button><p className="fine-print">AI analysis is unavailable in this build. You can review the sample testimony and export your review metadata.</p></aside></div>
    <PayloadWorkbench />
  </section>;
}
