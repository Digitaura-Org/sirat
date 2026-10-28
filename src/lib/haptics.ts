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

/** Resume AudioContext so the first tap can make sound (browser autoplay policy). */
export async function unlockHaptics(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      /* ignore */
    }
  }
}

/** True when the Vibration API exists (may still be a no-op on desktop / iOS). */
export function canVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

/** Likely to feel vibration (phones / tablets). Desktop browsers usually cannot. */
export function likelyHasVibrator(): boolean {
  if (!canVibrate()) return false;
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  // iOS Safari exposes no Vibration API; Android / some mobile Chromium do.
  return /Android|webOS|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua);
}

function playClick(strong = false) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // Short noise-like tick: square + quick decay reads as a physical click
    osc.type = "square";
    osc.frequency.setValueAtTime(strong ? 880 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(strong ? 220 : 180, now + (strong ? 0.08 : 0.04));
    osc.connect(gain);
    gain.connect(ctx.destination);

    const peak = strong ? 0.22 : 0.14;
    const dur = strong ? 0.12 : 0.055;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    /* ignore */
  }
}

/**
 * Feedback for tasbih taps. Always plays a short click when enabled
 * (desktop / iOS have no vibration). On Android also vibrates.
 */
export function hapticFeedback(enabled: boolean, kind: "tap" | "complete" = "tap") {
  if (!enabled) return;

  // Unlock + sound first so feedback works even when vibrate is a no-op
  void unlockHaptics();
  playClick(kind === "complete");

  if (canVibrate()) {
    try {
      if (kind === "complete") navigator.vibrate([50, 40, 80, 40, 120]);
      else navigator.vibrate(40);
    } catch {
      /* ignore */
    }
  }
}
