import { ArrowUpRight, Check, Circle } from "lucide-react";
import type { EvidenceFinding } from "../core/types";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import type { ReviewAction } from "../review/model";
import type { ReviewData } from "./ReviewWorkspace";
import { PayloadWorkbench } from "./PayloadWorkbench";
import { OnDeviceProbe } from "./OnDeviceProbe";

export function CoverageView({ data, onJump, dispatch }: { readonly data: ReviewData; readonly onJump: (id: string) => void; readonly dispatch: (action: ReviewAction) => void }) {
  return <section className="secondary-surface coverage-view" aria-labelledby="coverage-heading">
    <div className="secondary-heading"><span className="eyebrow">SOURCE COVERAGE</span><h2 id="coverage-heading">Keep the missing pieces in view.</h2><p>A citation is not a review. Cited lines may still be unreviewed; these counts overlap. Representation means a line is touched by a valid citation, not that every fact was captured.</p></div>
    <div className="coverage-summary"><div><strong>{data.coverage.representedLineCount}<small> / 10</small></strong><span>Lines cited by findings</span></div><div><strong>{data.coverage.unreviewedLineCount}<small> / 10</small></strong><span>Lines awaiting human review</span></div><div><strong>{data.coverage.reviewedUnrepresentedLineCount}</strong><span>Reviewed, outside findings</span></div></div>
     <div className="coverage-table-wrap"><table className="coverage-table"><caption className="sr-only">Citation and human review status for every source line</caption><thead><tr><th scope="col">Source</th><th scope="col">Testimony</th><th scope="col">Citation</th><th scope="col">Human review</th></tr></thead><tbody>{data.coverage.items.map((item) => <tr key={item.lineId}><td data-label="Source"><button className="text-button coordinate-link" onClick={() => onJump(item.lineId)}>1:{item.line} <ArrowUpRight /></button></td><td data-label="Testimony">{syntheticDeposition.lines.find((line) => line.id === item.lineId)?.text}</td><td data-label="Citation"><span className={item.status === "represented" ? "cited-label" : "outside-label"}>{item.status === "represented" ? "Cited" : "Outside findings"}</span></td><td data-label="Human review"><button className="coverage-review" aria-pressed={item.reviewed} onClick={() => dispatch({ type: "toggle-line", id: item.lineId })} aria-label={`Mark page 1 line ${item.line} ${item.reviewed ? "unreviewed" : "reviewed"}`}>{item.reviewed ? <Check /> : <Circle />}{item.reviewed ? "Reviewed" : "Mark reviewed"}</button></td></tr>)}</tbody></table></div>
  </section>;
}

export function ProcessingView({ onFindings }: { readonly onFindings: (findings: EvidenceFinding[]) => void }) {
  return <section className="secondary-surface processing-view" aria-labelledby="processing-heading">
    <div className="secondary-heading"><span className="eyebrow">PROCESSING BOUNDARY</span><h2 id="processing-heading">Know what leaves the page.</h2><p>Keep the original in this browser. Inspect and approve the masked fictional sample, test it with a cloud adversary, then generate source-linked findings through Firebase hybrid inference. Arbitrary documents remain disabled.</p></div>
    <OnDeviceProbe /><PayloadWorkbench onFindings={onFindings} />
  </section>;
}
