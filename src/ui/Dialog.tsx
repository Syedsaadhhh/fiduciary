import { useEffect, useRef } from "react";
import { ArrowUpRight, BookOpen, CheckCheck, X } from "lucide-react";

export function HelpDialog({ kind, onClose, onReset }: {
  readonly kind: "guide" | "reset" | null; readonly onClose: () => void; readonly onReset: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (kind && !dialog?.open) dialog?.showModal();
    if (!kind && dialog?.open) dialog.close();
  }, [kind]);
  return <dialog ref={ref} className="help-dialog" aria-labelledby="dialog-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <div className="dialog-top"><span className="eyebrow">THE FIDUCIARY SAMPLE</span><button autoFocus className="icon-button" aria-label="Close dialog" onClick={onClose}><X /></button></div>
    {kind === "reset" ? <>
      <h2 id="dialog-title">Start a fresh review?</h2>
      <p>This clears the finding decisions and source-line review marks in this tab.</p>
      <div className="dialog-actions"><button className="button secondary" onClick={onClose}>Keep my review</button><button className="button primary" onClick={onReset}>Reset sample review</button></div>
    </> : <>
      <h2 id="dialog-title">Read closely. Decide for yourself.</h2>
      <p>This synthetic deposition has 10 source lines and opens with 3 hand-authored proposals. Configured processing can replace them with proposals from the approved sanitized fixture; all findings require human review.</p>
      <div className="guide-item"><ArrowUpRight /><div><h3>Follow the source</h3><p>Select a quote to jump to its page and line. Read the question and surrounding testimony before deciding.</p></div></div>
      <div className="guide-item"><BookOpen /><div><h3>A match has a narrow meaning</h3><p>“Source matched” means the wording, page, line and speaker match this sample. It does not establish that a claim follows, that testimony is true, or that a legal contradiction exists.</p></div></div>
      <div className="guide-item"><CheckCheck /><div><h3>Keep two kinds of review separate</h3><p>Accept or reject a proposed finding. Mark source lines reviewed separately, including those outside any finding. Accepting a finding never marks its lines reviewed.</p></div></div>
      <p className="fine-print">Review metadata stays in this tab’s session storage when available. Export contains review metadata only. Processing is limited to an explicitly approved sanitized version of the bundled fictional sample; the original testimony and private replacement map stay in this browser. Real deposition processing is unavailable while genuine on-device extraction remains unverified.</p>
      <button className="button primary" onClick={onClose}>Back to the testimony <ArrowUpRight /></button>
    </>}
  </dialog>;
}
