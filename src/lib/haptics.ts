let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  return audioCtx;
}

/** True when the Vibration API exists (may still be a no-op on desktop). */
export function canVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/** Likely to feel vibration (phones / tablets). Desktop browsers usually cannot. */
export function likelyHasVibrator(): boolean {
  if (!canVibrate()) return false;
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

function playClick(strong = false) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = strong ? 720 : 480;
    const now = ctx.currentTime;
    const dur = strong ? 0.14 : 0.045;
    gain.gain.setValueAtTime(strong ? 0.09 : 0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  } catch {
    /* ignore */
  }
}

/**
 * Feedback for tasbih taps. Uses Vibration API when available,
 * plus a short click (needed on desktop / iOS where vibrate is unsupported).
 */
export function hapticFeedback(enabled: boolean, kind: "tap" | "complete" = "tap") {
  if (!enabled) return;

  if (canVibrate()) {
    try {
      if (kind === "complete") navigator.vibrate([80, 40, 80, 40, 120]);
      else navigator.vibrate(25);
    } catch {
      /* ignore */
    }
  }

  // Sound fallback / companion — always when vibrate hardware is unlikely
  if (!likelyHasVibrator()) {
    playClick(kind === "complete");
  } else if (kind === "complete") {
    // Extra confirmation on mobile when target reached
    playClick(true);
  }
}
