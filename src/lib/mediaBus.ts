/**
 * Tiny cross-component bus so only one audio source plays at a time
 * (e.g. starting Quran radio pauses ayah recitation and vice versa).
 */
const EVENT = "sirat:media-start";

export type MediaSource = "radio" | "quran" | "other";

export function announcePlayback(source: MediaSource) {
  window.dispatchEvent(new CustomEvent<MediaSource>(EVENT, { detail: source }));
}

export function onOtherPlayback(self: MediaSource, cb: () => void): () => void {
  const handler = (e: Event) => {
    if ((e as CustomEvent<MediaSource>).detail !== self) cb();
  };
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
