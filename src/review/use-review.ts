import { useEffect, useState } from "react";
import { emptyReview, restoreReview, reviewReducer, serializeReview, SESSION_KEY } from "./model";
import type { ReviewAction } from "./model";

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
  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, serializeReview(state)); }
    catch { setStorageAvailable(false); }
  }, [state]);
  const dispatch = (action: ReviewAction) => setState((previous) => reviewReducer(previous, action));
  return { state, dispatch, recovered: initial.recovered, storageAvailable };
}
