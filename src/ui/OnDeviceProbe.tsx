import { useState } from "react";
import { Check, Laptop, LockKeyhole, RotateCcw, TriangleAlert } from "lucide-react";
import { currentFirebaseReadiness } from "../firebase/config";
import { runAppCheckProbe, runOnDeviceProbe, type AppCheckProbeResult, type OnDeviceProbeResult } from "../firebase/client";

function blockedMessage(result: Extract<OnDeviceProbeResult, { status: "blocked" }>): string {
  if (result.reason === "not-configured") return "Firebase project and App Check settings are not configured in this build.";
  if (result.reason === "on-device-unavailable") return "Chrome or the local model did not make on-device inference available. Raw transcript data stayed local.";
  if (result.reason === "unexpected-inference-source") return "The response did not prove on-device inference. The result was rejected.";
  return "Firebase or App Check could not initialize. No inference result was accepted.";
}

export function OnDeviceProbe() {
  const readiness = currentFirebaseReadiness();
  const [result, setResult] = useState<OnDeviceProbeResult | null>(null);
  const [running, setRunning] = useState(false);
  const [appCheckResult, setAppCheckResult] = useState<AppCheckProbeResult | null>(null);
  const [checkingAppCheck, setCheckingAppCheck] = useState(false);
  const configured = readiness.status === "ready";

  function handleAppCheck(): void {
    setCheckingAppCheck(true);
    setAppCheckResult(null);
    runAppCheckProbe().then(setAppCheckResult).catch(() => {
      setAppCheckResult({ status: "blocked", reason: "app-check-or-firebase" });
    }).finally(() => { setCheckingAppCheck(false); });
  }

  async function check() {
    setRunning(true);
    setResult(null);
    setResult(await runOnDeviceProbe());
    setRunning(false);
  }

  function handleCheck(): void {
    check().catch(() => {
      setRunning(false);
      setResult({ status: "blocked", reason: "app-check-or-firebase" });
    });
  }

  let buttonLabel = "Check on-device";
  if (running) buttonLabel = "Checking…";
  else if (result?.status === "on-device") buttonLabel = "Check again";
  const buttonIcon = result?.status === "on-device" ? <RotateCcw /> : <LockKeyhole />;

  return <section className="on-device-probe" aria-labelledby="on-device-heading">
    <div className="probe-icon"><Laptop /></div>
    <div className="probe-copy"><span className="eyebrow">FIREBASE AI LOGIC · ONLY_ON_DEVICE</span><h3 id="on-device-heading">Verify Firebase and the local model.</h3><p>The local model receives only the fixed prompt “Respond with exactly the word OK.”, never transcript text. The result is accepted only when Firebase reports <code>on_device</code>.</p><p>App Check verifies the Firebase connection by exchanging an attestation token. It sends no prompt or testimony.</p>{readiness.status === "ready" && <p className="probe-hint">Project: {readiness.config.firebase.projectId} · App Check: {readiness.config.appCheckMode === "debug" ? "local development debug provider" : "production attestation provider"}</p>}{appCheckResult?.status === "verified" && <p className="probe-result success" role="status"><Check /> Firebase App Check token accepted ({appCheckResult.mode === "debug" ? "local debug provider; production attestation still required" : "enterprise provider"}).</p>}{appCheckResult?.status === "blocked" && <p className="probe-result blocked" role="alert"><TriangleAlert /> App Check could not verify this browser. Check project settings and the registered local debug token.</p>}{result?.status === "on-device" && <p className="probe-result success" role="status"><Check /> On-device response confirmed: {result.text}</p>}{result?.status === "blocked" && <p className="probe-result blocked" role="alert"><TriangleAlert /> {blockedMessage(result)}</p>}</div>
    <div className="probe-action"><button className="button secondary" disabled={!configured || checkingAppCheck || running} onClick={handleAppCheck}>{checkingAppCheck ? "Verifying…" : "Verify App Check"}<LockKeyhole /></button><button className="button secondary" disabled={!configured || running || checkingAppCheck} onClick={handleCheck}>{buttonLabel}{buttonIcon}</button>{!configured && <span className="probe-hint">Setup required</span>}</div>
  </section>;
}
