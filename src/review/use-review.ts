import { useEffect, useState } from "react";
import { emptyReview, restoreReview, reviewReducer, serializeReview, SESSION_KEY } from "./model";
import type { ReviewAction } from "./model";
import type { EvidenceFinding } from "../core/types";
import { sampleFindings } from "../fixtures/sample-findings";

function loadReview() {
  try {
    const restored = restoreReview(sessionStorage.getItem(SESSION_KEY));
    return { ...restored, storageAvailable: true };
  } catch {
    return { state: emptyReview(), recovered: false, storageAvailable: false };
  }
}

export function useReview() {
  const [initial] = useState(loadReview);
  const [state, setState] = useState(initial.state);
  const [storageAvailable, setStorageAvailable] = useState(initial.storageAvailable);
  const [proposals, setProposals] = useState(sampleFindings);
  useEffect(() => {
    // Generated testimony and restored identities stay in memory. Never persist model content.
    if (proposals !== sampleFindings) return;
    try { sessionStorage.setItem(SESSION_KEY, serializeReview(state)); }
    catch { setStorageAvailable(false); }
  }, [state, proposals]);
  const dispatch = (action: ReviewAction) => {
    if (action.type === "reset") setProposals(sampleFindings);
    setState((previous) => reviewReducer(previous, action, proposals));
  };
  const replaceFindings = (findings: EvidenceFinding[]) => {
    setProposals(findings);
    setState({ dispositions: Object.fromEntries(findings.map((finding) => [finding.id, "needs-review"])), reviewedLineIds: [] });
  };
  return { state, proposals, replaceFindings, dispatch, recovered: initial.recovered, storageAvailable };
}
