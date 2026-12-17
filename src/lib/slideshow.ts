/**
 * The shared slideshow schedule. Every screen works out which photo is on show from the same inputs
 * (the host's anchor and the photos' upload times), so all screens agree with no messages.
 *
 * - Photos loop oldest first, so a new upload never shifts the photos already in the loop
 *   (the old newest-first order moved every photo along by one whenever a photo arrived,
 *   which made screens jump back and repeat).
 * - A photo uploaded after the anchor goes to the front of a queue: it is shown at the next slide,
 *   then the loop carries on exactly where it was, and the photo joins the end of the loop.
 * - A new photo only counts from a short moment after its upload time, so every screen
 *   has received it before it is due and none of them has to rewrite what it already showed.
 */

export const ARRIVAL_DELAY_MS = 10_000;

export interface SlideItem {
  id: string;
  /** Upload time in ms (server clock) */
  t: number;
}

export interface SlidePlan {
  /** The rotation, oldest first: what the anchor index counts into */
  order: string[];
  /** Photo id on show at a slide number (0 = the anchor's slide); null when there are no photos */
  idAt: (slot: number) => string | null;
  /** The anchor time actually used (the first photo's time when the host never moved the slideshow) */
  anchorMs: number;
  /** The anchor index that puts photo `id` on show at a new anchor time (for the host's skips) */
  indexForAnchor: (id: string, newAnchorMs: number) => number;
}

/**
 * @param items     public photos, any order
 * @param anchorMs  when the host last moved the slideshow (server clock); 0 if never
 * @param anchorIndex index into the rotation shown at the anchor
 * @param slideMs   how long each photo is on screen
 */
export function planSlideshow(items: SlideItem[], anchorMs: number, anchorIndex: number, slideMs: number): SlidePlan {
  const sorted = [...items]
    .map((it) => ({ id: it.id, eff: (Number.isFinite(it.t) ? it.t : 0) + ARRIVAL_DELAY_MS }))
    .sort((a, b) => a.eff - b.eff || a.id.localeCompare(b.id));
  const order = sorted.map((s) => s.id);
  const indexForAnchor = (id: string, newAnchorMs: number) => {
    const loop = sorted.filter((s) => s.eff <= newAnchorMs);
    const i = loop.findIndex((s) => s.id === id);
    // A photo too new to be in the loop yet is queued and shown next anyway: resume from the loop's end
    return i >= 0 ? i : Math.max(0, loop.length - 1);
  };
  if (sorted.length === 0) return { order, idAt: () => null, anchorMs, indexForAnchor };

  // Never moved by the host: start from the first photo, so every screen still agrees
  const anchor = anchorMs > 0 ? anchorMs : sorted[0].eff;
  const base = sorted.filter((s) => s.eff <= anchor).map((s) => s.id);
  const arrivals = sorted
    .filter((s) => s.eff > anchor)
    .map((s) => ({ id: s.id, slot: Math.ceil((s.eff - anchor) / slideMs) }));
  const start = base.length ? ((anchorIndex % base.length) + base.length) % base.length : 0;

  const idAt = (target: number): string | null => {
    const loop = [...base];
    let cursor = start;
    let queue: string[] = [];
    let next = 0; // the next slide number not yet filled

    // Fills slides next .. upTo-1: queued photos first, then the loop
    const advance = (upTo: number) => {
      let n = upTo - next;
      if (n <= 0) return;
      next = upTo;
      const fromQueue = Math.min(queue.length, n);
      queue = queue.slice(fromQueue);
      n -= fromQueue;
      if (n > 0 && loop.length) cursor = (cursor + n) % loop.length;
    };

    if (target < 0) {
      // Before the anchor: just the loop, backwards
      if (!loop.length) return null;
      return loop[(((start + target) % loop.length) + loop.length) % loop.length];
    }
    for (const a of arrivals) {
      if (a.slot > target) break;
      advance(a.slot);
      queue.push(a.id);
      loop.push(a.id);
    }
    advance(target);
    if (queue.length) return queue[0];
    return loop.length ? loop[cursor] : null;
  };

  return { order, idAt, anchorMs: anchor, indexForAnchor };
}
