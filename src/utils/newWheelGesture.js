// A mouse wheel can emit separate large notches before trackpad inertia has
// gone quiet. Recognise those notches without counting every momentum event.
export default function newWheelGesture(event, now, previous) {
  const gap = now - previous;
  const delta = Math.abs(event.deltaY);
  return gap > 180 || (gap >= 100 && (event.deltaMode === 1 || delta >= 80));
}
