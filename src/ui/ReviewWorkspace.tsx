import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Check, CheckCheck, ChevronRight, Circle, CornerDownRight, Search, X } from "lucide-react";
import type { CoverageItem, EvidenceFinding, SourceSpan } from "../core/types";
import { findingTitles } from "../fixtures/sample-findings";
import { syntheticDeposition } from "../fixtures/synthetic-deposition";
import type { deriveReview, Disposition, ReviewAction } from "../review/model";

export type ReviewData = ReturnType<typeof deriveReview>;
export type SourceFilter = "all" | "unreviewed" | "outside";
export type FindingFilter = "all" | Disposition;
export interface SourceJump { id: string; sequence: number }

export const statusLabels: Record<Disposition, string> = {
  "needs-review": "Needs review", accepted: "Accepted", rejected: "Rejected",
};

function Citation({ span, relation, onJump }: {
  readonly span: SourceSpan; readonly relation: string; readonly onJump: (id: string) => void;
}) {
  const line = syntheticDeposition.lines.find((item) => item.page === span.pageStart && item.line === span.lineStart);
  return <button className={`citation ${relation}`} onClick={() => line && onJump(line.id)} aria-label={`Open ${relation} source, page ${span.pageStart} line ${span.lineStart}`}>
    <span className="citation-label">{relation === "challenges" ? "Later account" : "Source testimony"}<ArrowUpRight /></span>
    <q>{span.quote}</q>
    <span className="citation-footer"><span>p. {span.pageStart}:{span.lineStart}{span.lineEnd !== span.lineStart && `–${span.lineEnd}`} <span className="speaker-label">{span.speaker === "A" ? "Witness" : "Question"} · {span.speaker}</span></span><span>{relation === "challenges" ? "Challenging span" : "Supporting span"}</span></span>
  </button>;
}

function FindingActions({ finding, usable, dispatch, onNotice }: {
  readonly finding: EvidenceFinding; readonly usable: boolean; readonly dispatch: (action: ReviewAction) => void; readonly onNotice: (message: string) => void;
}) {
  function decide(status: Disposition) {
    dispatch({ type: "disposition", id: finding.id, status });
    onNotice(status === "needs-review" ? "Finding returned to review." : `Finding ${status}. Source-line review is unchanged.`);
  }
  return <div className="finding-actions">
    {finding.reviewStatus === "needs-review" ? <>
      <button className="button primary small action-accept" disabled={!usable} onClick={() => decide("accepted")}><Check /> Accept finding</button>
      <button className="button danger-outline small action-reject" onClick={() => decide("rejected")}><X /> Reject</button>
    </> : <>
      <span className={`disposition ${finding.reviewStatus}`}><CheckCheck /> {statusLabels[finding.reviewStatus]}</span>
      <button className="text-button undo-action" onClick={() => decide("needs-review")}>Undo decision</button>
    </>}
    <span className="human-label">Independent review</span>
  </div>;
}

function FindingCard({ item, index, selected, onSelect, onJump, dispatch, onNotice }: {
  readonly item: ReviewData["findings"][number]; readonly index: number; readonly selected: boolean;
  readonly onSelect: () => void; readonly onJump: (id: string) => void;
  readonly dispatch: (action: ReviewAction) => void; readonly onNotice: (message: string) => void;
}) {
  const { finding, usable } = item;
  const isPair = finding.kind === "potential-inconsistency";
  return <article className={`finding-card ${selected ? "selected" : ""}`} aria-label={`Finding ${index + 1}`}>
    <button className="finding-select" onClick={onSelect} aria-expanded={selected} aria-controls={`finding-${finding.id}`}>
      <span className="finding-meta"><span className={`kind-label ${isPair ? "warning" : ""}`}>{isPair ? "Potential inconsistency" : "Testimony"}</span><span className="finding-number">{String(index + 1).padStart(2, "0")}</span></span>
      <span className="finding-title">{findingTitles[finding.id] ?? finding.claim}<ChevronRight className={selected ? "rotated" : ""} /></span>
      {!selected && <span className="compact-finding"><span>{finding.evidence.map((link) => `p. ${link.span.pageStart}:${link.span.lineStart}`).join("  /  ")}</span><span>{statusLabels[finding.reviewStatus]}</span></span>}
    </button>
    {selected && <div id={`finding-${finding.id}`} className="finding-content">
      <p className="claim">{finding.claim}</p>
      <div className="source-match">{usable ? <><Check /> Source matched <span>Wording & coordinates only</span></> : <><X /> Source needs attention <span>Acceptance blocked</span></>}</div>
      {usable && <div className="citation-pair">{finding.evidence.map((link) => <Citation key={`${link.relation}-${link.span.lineStart}`} {...link} onJump={onJump} />)}</div>}
      {isPair && <p className="interpretation-note">Two accounts to examine together. A potential inconsistency requires your interpretation.</p>}
      <FindingActions finding={finding} usable={usable} dispatch={dispatch} onNotice={onNotice} />
    </div>}
  </article>;
}

export function FindingsPane({ data, selectedId, onSelect, filter, onFilter, onJump, dispatch, onNotice }: {
  readonly data: ReviewData; readonly selectedId: string; readonly onSelect: (id: string) => void;
  readonly filter: FindingFilter; readonly onFilter: (filter: FindingFilter) => void;
  readonly onJump: (id: string) => void; readonly dispatch: (action: ReviewAction) => void; readonly onNotice: (message: string) => void;
}) {
  const visible = data.findings.filter((item) => filter === "all" || item.finding.reviewStatus === filter);
  return <section className="findings-pane" aria-labelledby="findings-heading">
    <div className="pane-heading"><div><h2 id="findings-heading">Proposed findings <span className="count-badge">{data.findings.length}</span></h2><p>{data.findings[0]?.finding.id.startsWith("ai-") ? "Firebase AI proposals · human review required" : "Hand-authored sample proposals"}</p></div><span className="section-number">01</span></div>
    <div className="finding-filters" role="group" aria-label="Filter findings">
      {(["all", "needs-review", "accepted", "rejected"] as const).map((value) => <button key={value} aria-pressed={filter === value} onClick={() => onFilter(value)}>{value === "all" ? "All findings" : statusLabels[value]}<span>{value === "all" ? data.findings.length : data.findings.filter((item) => item.finding.reviewStatus === value).length}</span></button>)}
    </div>
    <div className="finding-list">
      {visible.map((item) => <FindingCard key={item.finding.id} item={item} index={data.findings.indexOf(item)} selected={selectedId === item.finding.id} onSelect={() => onSelect(item.finding.id)} onJump={onJump} dispatch={dispatch} onNotice={onNotice} />)}
      {visible.length === 0 && <div className="empty-state"><CheckCheck /><h3>No findings here yet</h3><p>Review a finding to change its decision.</p><button className="text-button" onClick={() => onFilter("all")}>Show all findings</button></div>}
    </div>
    <div className="review-reminder"><CornerDownRight /><p>A finding can cite a line you haven’t reviewed. <strong>Check the source independently.</strong></p></div>
  </section>;
}

function Highlight({ text, query }: { readonly text: string; readonly query: string }) {
  const index = query ? text.toLocaleLowerCase("en").indexOf(query.toLocaleLowerCase("en")) : -1;
  if (index < 0) return <>{text}</>;
  return <>{text.slice(0, index)}<mark>{text.slice(index, index + query.length)}</mark>{text.slice(index + query.length)}</>;
}

function SourceReviewButton({ item, onToggle }: { readonly item: CoverageItem; readonly onToggle: () => void }) {
  return <button className={`line-review ${item.reviewed ? "reviewed" : ""}`} onClick={onToggle} aria-label={`Mark page ${item.page} line ${item.line} ${item.reviewed ? "unreviewed" : "reviewed"}`} aria-pressed={item.reviewed} title={item.reviewed ? "Reviewed — click to undo" : "Mark this line reviewed"}>{item.reviewed ? <Check /> : <Circle />}</button>;
}

export function TranscriptPane({ data, jump, query, onQuery, filter, onFilter, onJump, dispatch }: {
  readonly data: ReviewData; readonly jump: SourceJump; readonly query: string; readonly onQuery: (query: string) => void;
  readonly filter: SourceFilter; readonly onFilter: (filter: SourceFilter) => void;
  readonly onJump: (id: string) => void; readonly dispatch: (action: ReviewAction) => void;
}) {
  const rows = useRef(new Map<string, HTMLDivElement>());
  useEffect(() => {
    if (jump.sequence === 0) return;
    const row = rows.current.get(jump.id);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [jump]);
  const normalizedQuery = query.trim();
  const visible = syntheticDeposition.lines.filter((line) => {
    const item = data.coverage.items.find((entry) => entry.lineId === line.id)!;
    const inScope = filter === "all" || (filter === "unreviewed" ? !item.reviewed : item.status !== "represented");
    return inScope && line.text.toLocaleLowerCase("en").includes(normalizedQuery.toLocaleLowerCase("en"));
  });
  const next = data.coverage.items.find((item) => !item.reviewed && item.lineId !== jump.id) ?? data.coverage.items.find((item) => !item.reviewed);
  return <section className="transcript-pane" aria-labelledby="source-heading">
    <div className="pane-heading"><div><h2 id="source-heading">Original testimony</h2><p>Jordan Lee <span className="dot-separator">·</span> Witness</p></div><span className="sample-stamp">SYNTHETIC</span></div>
    <div className="source-tools"><label className="source-search"><Search /><span className="sr-only">Find in transcript</span><input type="search" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Find in testimony…" maxLength={200} /></label><label><span className="sr-only">Filter source lines</span><select value={filter} onChange={(event) => onFilter(event.target.value as SourceFilter)}><option value="all">All lines</option><option value="unreviewed">Unreviewed</option><option value="outside">Outside findings</option></select></label></div>
    <div className="transcript-page">
      <div className="transcript-running-head"><span>DEPOSITION EXCERPT</span><span>PAGE 01</span></div>
      <div className="source-row-labels"><span>LINE</span><span>SPEAKER / TESTIMONY</span><CheckCheck aria-label="Review marks" /></div>
      {visible.map((line) => {
        const item = data.coverage.items.find((entry) => entry.lineId === line.id)!;
        return <div key={line.id} ref={(element) => { if (element) rows.current.set(line.id, element); else rows.current.delete(line.id); }} tabIndex={-1} id={`source-${line.id}`} className={`transcript-line ${jump.id === line.id ? "source-selected" : ""} ${item.reviewed ? "is-reviewed" : ""}`} aria-label={`Page ${line.page} line ${line.line}`}>
          <span className="line-coordinate">{String(line.line).padStart(2, "0")}<span className={`citation-dot ${item.status === "represented" ? "cited" : ""}`} title={item.status === "represented" ? "Cited by a finding" : "Outside findings"} /></span>
          <span className="testimony"><span className="transcript-speaker">{line.speaker}.</span><span><Highlight text={line.text} query={normalizedQuery} /></span></span>
          <SourceReviewButton item={item} onToggle={() => dispatch({ type: "toggle-line", id: line.id })} />
        </div>;
      })}
      {visible.length === 0 && <div className="empty-state"><Search /><h3>No source lines match</h3><p>Try another phrase or return to all testimony.</p><button className="text-button" onClick={() => { onQuery(""); onFilter("all"); }}>Clear search and filters</button></div>}
      <div className="transcript-end"><span />End of sample<span /></div>
    </div>
    <div className="source-footer"><span><span className="legend-dot" /> Cited line <span className="dot-separator">·</span> {visible.length} of 10 shown</span><button className="text-button" disabled={!next} onClick={() => next && onJump(next.lineId)}>Next unreviewed <ArrowDown /></button></div>
  </section>;
}
