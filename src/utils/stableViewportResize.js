// Mobile browser chrome changes height during a swipe. Keep the current story
// geometry until a real resize (rotation, breakpoint, or large height change).
export default function stableViewportResize(callback) {
  let width = innerWidth, height = innerHeight;
  return () => {
    if ((innerWidth <= 767 || matchMedia('(any-pointer:coarse)').matches)
      && width === innerWidth && Math.abs(innerHeight - height) < 160) return;
    width = innerWidth;
    height = innerHeight;
    callback();
  };
}
