// Sample the illustrated cord in its resting pose. Neighbouring offsets are
// coupled, so a nudge travels down the cable without unwinding the loop.
export function springCord(
  path: SVGPathElement,
  onPluck: (position: number) => void,
) {
  const view = path.ownerSVGElement;
  const original = path.getAttribute('d') ?? '';
  if (!view || !original) return () => {};
  const length = path.getTotalLength();
  const last = 72;
  const nodes = Array.from({ length: last + 1 }, (_, i) => {
    const { x, y } = path.getPointAtLength((i / last) * length);
    return { x, y, offset: 0, velocity: 0 };
  });
  let grip: { pointer: number; node: number; y: number } | undefined;
  let frame = 0;
  let then = 0;
  const step = 1000 / 120;
  function simulate() {
    for (let i = 1; i < last; i++) {
      const node = nodes[i];
      const tension =
        nodes[i - 1].offset + nodes[i + 1].offset - 2 * node.offset;
      node.velocity =
        (node.velocity + 0.28 * tension - 0.018 * node.offset) * 0.949;
    }
    for (const n of nodes) n.offset += n.velocity;
    if (grip) {
      const n = nodes[grip.node];
      n.offset = Math.max(-145, Math.min(96, grip.y - n.y));
      n.velocity = 0;
    }
  }
  function tick(now: number) {
    then = Math.max(then, now - 48);
    while (then + step <= now) {
      simulate();
      then += step;
    }
    if (
      !grip &&
      nodes.every(
        (n) => Math.abs(n.offset) < 0.12 && Math.abs(n.velocity) < 0.05,
      )
    ) {
      reset();
      return;
    }
    let d = `M${nodes[0].x},${nodes[0].y}`;
    for (let i = 1; i < last; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const y = a.y + a.offset;
      d += ` Q${a.x} ${y} ${(a.x + b.x) / 2} ${(y + b.y + b.offset) / 2}`;
    }
    path.setAttribute('d', `${d} L${nodes[last].x} ${nodes[last].y}`);
    frame = requestAnimationFrame(tick);
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const n of nodes) n.offset = n.velocity = 0;
    path.setAttribute('d', original);
  }
  function interact(event: PointerEvent) {
    const matrix = view?.getScreenCTM();
    if (!view || !matrix || !event.isPrimary) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    if (grip) {
      grip.y = y;
      return;
    }
    const grabbing = event.type === 'pointerdown';
    const dy = event.movementY || 1;
    const force = Math.sign(dy) * Math.min(8, 1 + Math.abs(dy) * 0.8);
    let nearest = 64;
    let index = 0;
    for (let i = 1; i < last; i++) {
      const n = nodes[i];
      const distance = Math.hypot(x - n.x, y - n.y - n.offset);
      if (distance > 64) continue;
      if (distance < nearest) {
        nearest = distance;
        index = i;
      }
      if (!grabbing) {
        n.velocity = Math.max(
          -12,
          Math.min(12, n.velocity + force * (1 - distance / 64)),
        );
      }
    }
    if (!index) return;
    if (grabbing) {
      view.setPointerCapture(event.pointerId);
      grip = { pointer: event.pointerId, node: index, y };
    }
    if (!frame) {
      then = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== grip?.pointer) return;
    if (
      event.type === 'pointerup' &&
      Math.abs(grip.y - nodes[grip.node].y) > 14
    ) {
      onPluck(grip.node / last);
    }
    grip = undefined;
  }

  const events = new AbortController();
  const options = { signal: events.signal };
  view.addEventListener('pointermove', interact, options);
  view.addEventListener('pointerdown', interact, options);
  view.addEventListener('pointerup', release, options);
  view.addEventListener('lostpointercapture', release, options);
  return () => {
    events.abort();
    reset();
  };
}
