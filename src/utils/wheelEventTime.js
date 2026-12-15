// Input timestamps preserve the user's gesture when rendering delays delivery.
export default function wheelEventTime(event) {
  const now = performance.now();
  return Number.isFinite(event.timeStamp) && event.timeStamp >= 0 && event.timeStamp <= now + 1000 ? event.timeStamp : now;
}
