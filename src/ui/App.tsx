import { useState } from "react";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, BookOpen, ChartNoAxesColumnIncreasing, ChevronRight, FileText, FolderOpen, Info, Laptop, LockKeyhole, PanelLeft, RotateCcw } from "lucide-react";
import { deriveReview, exportReview } from "../review/model";
import { useReview } from "../review/use-review";
import { HelpDialog } from "./Dialog";
import { FindingsPane, TranscriptPane } from "./ReviewWorkspace";
import type { FindingFilter, SourceFilter, SourceJump } from "./ReviewWorkspace";
import { CoverageView, ProcessingView } from "./SecondaryViews";

type View = "review" | "coverage" | "processing";
const navigation = [
  { id: "review", label: "Evidence review", Icon: BookOpen },
  { id: "coverage", label: "Source coverage", Icon: ChartNoAxesColumnIncreasing },
  { id: "processing", label: "Processing boundary", Icon: LockKeyhole },
] as const;

function downloadReview(content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "fiduciary-synthetic-review.json";
  anchor.click();
  // Defer revocation until the browser has consumed the download URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App() {
  const review = useReview();
  const data = deriveReview(review.state, review.proposals);
  const [view, setView] = useState<View>("review");
  const [selectedId, setSelectedId] = useState("entry-timing");
  const [findingFilter, setFindingFilter] = useState<FindingFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [query, setQuery] = useState("");
  const [jump, setJump] = useState<SourceJump>({ id: "p1-l04", sequence: 0 });
  const [dialog, setDialog] = useState<"guide" | "reset" | null>(null);
  const [notice, setNotice] = useState("");
  const reviewedCount = 10 - data.coverage.unreviewedLineCount;
  const pendingCount = data.findings.filter((item) => item.finding.reviewStatus === "needs-review").length;
  const outsideCount = 10 - data.coverage.representedLineCount;

  function jumpToSource(id: string) {
    setView("review");
    setQuery("");
    setSourceFilter("all");
    setJump((previous) => ({ id, sequence: previous.sequence + 1 }));
  }

  function exportSnapshot() {
    try { downloadReview(exportReview(review.state, review.proposals)); setNotice("Review snapshot downloaded. It contains review metadata, not transcript text or an inference receipt."); }
    catch { setNotice("The review snapshot could not be downloaded. Your review remains in this tab."); }
  }

  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to evidence workspace</a>
    <aside className="sidebar">
      <a className="brand" href="#main-content" aria-label="Fiduciary workspace"><span className="brand-mark" aria-hidden="true">F<span /></span><span>fiduciary<span className="brand-period">.</span></span></a>
      <div className="workspace-label">YOUR WORKSPACE</div>
      <div className="matter"><span className="matter-icon"><FolderOpen /></span><div><strong>Loading dock inquiry</strong><span>Synthetic matter <span className="matter-code">/ 001</span></span></div></div>
      <nav aria-label="Workspace">{navigation.map(({ id, label, Icon }) => <button className={`nav-item ${view === id ? "active" : ""}`} key={id} aria-current={view === id ? "page" : undefined} onClick={() => setView(id)}><Icon /><span>{label}</span>{id === "review" && <span className="nav-count">{pendingCount}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><Laptop /><strong>Sample stays local</strong><p>Original testimony stays in this browser. Only an approved, sanitized sample may leave.</p></div><button className="sidebar-link" onClick={() => setDialog("guide")}><Info /> Sample guide <ArrowUpRight /></button><button className="sidebar-link muted" onClick={() => setDialog("reset")}><RotateCcw /> Reset review</button><div className="sidebar-signoff"><span className="small-brand-mark">f.</span><span>Consider the evidence.</span></div></div>
    </aside>
    <div className="app-body">
      <header className="topbar"><div className="breadcrumb"><PanelLeft /><span>Synthetic matter</span><ChevronRight /><strong>{navigation.find((item) => item.id === view)?.label}</strong></div><span className="local-indicator"><span /> BROWSER PROTOTYPE</span><div className="mobile-tools"><button className="icon-button" aria-label="Open sample guide" onClick={() => setDialog("guide")}><Info /></button><button className="icon-button" aria-label="Reset review" onClick={() => setDialog("reset")}><RotateCcw /></button></div></header>
      <main id="main-content" tabIndex={-1}>
        <div className="page-heading"><div><div className="heading-kicker"><span className="accent-rule" /> DEPOSITION REVIEW</div><h1>Evidence, <em>in context.</em></h1><p>Inspect witness testimony, evaluate consistency, and audit source coverage.</p></div><button className="button secondary export-button" onClick={exportSnapshot}><ArrowDownToLine /> Export review</button></div>
        {(review.recovered || !review.storageAvailable) && <p className="session-warning" role="status">{review.recovered ? "Saved review metadata was invalid. A fresh sample review has been opened. " : ""}{!review.storageAvailable && "Session storage is unavailable. Reloading may clear your review."}</p>}
        <section className="review-overview" aria-label="Review overview"><div className="document-overview"><span className="document-icon"><FileText /></span><div><strong>Jordan Lee</strong><span>Synthetic deposition <span className="dot-separator">·</span> 1 page <span className="dot-separator">·</span> 10 lines</span></div></div><div className="overview-stat"><strong>{String(pendingCount).padStart(2, "0")}</strong><span>Findings to review</span></div><div className="overview-progress"><div><strong>{reviewedCount}<span> / 10</span></strong><span>Source lines reviewed</span></div><progress value={reviewedCount} max={10} aria-label="Human source-line review progress" /></div><button className="outside-link" onClick={() => setView("coverage")}><span><strong>{outsideCount}</strong> lines outside findings</span><ArrowUpRight /></button></section>
        {view === "review" && <><div className="workspace-context"><span className="context-label">THE LOADING DOCK ACCOUNT</span><button className="text-button" onClick={() => setDialog("guide")}><Info /> What does “Source matched” mean?</button></div><div className="review-grid"><FindingsPane data={data} selectedId={selectedId} onSelect={setSelectedId} filter={findingFilter} onFilter={setFindingFilter} onJump={jumpToSource} dispatch={review.dispatch} onNotice={setNotice} /><TranscriptPane data={data} jump={jump} query={query} onQuery={setQuery} filter={sourceFilter} onFilter={setSourceFilter} onJump={jumpToSource} dispatch={review.dispatch} /></div><div className="workspace-bottom"><span><LockKeyhole /> {review.proposals[0]?.id.startsWith("ai-") ? "Firebase proposals · Quotes restored and matched locally · Human review required" : "Hand-authored sample findings · Review stays in this browser"}</span><button className="text-button" onClick={() => setView("processing")}>View processing boundary <ArrowRight /></button></div></>}
        {view === "coverage" && <CoverageView data={data} onJump={jumpToSource} dispatch={review.dispatch} />}
        <div hidden={view !== "processing"}><ProcessingView onFindings={(findings) => {
          review.replaceFindings(findings); setSelectedId(findings[0]?.id ?? ""); setFindingFilter("all"); setView("review");
          setNotice("Firebase proposals loaded. Quotes matched locally; all findings and source lines require fresh human review.");
        }} /></div>
        <footer className="page-footer"><span>FIDUCIARY <span className="dot-separator">/</span> EVIDENCE REVIEW PLATFORM</span><span>Synthetic testimony. Human judgment.</span></footer>
        <div className="status-message" role="status" aria-live="polite">{notice}</div>
      </main>
    </div>
    <HelpDialog kind={dialog} onClose={() => setDialog(null)} onReset={() => { review.dispatch({ type: "reset" }); setDialog(null); setNotice("Sample review reset."); }} />
  </div>;
}
