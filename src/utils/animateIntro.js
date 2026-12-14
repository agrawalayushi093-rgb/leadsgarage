// Logo and animation adapted from the supplied intro preview.
export default function animateIntro(root, finish) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = root.querySelector('svg');
    var letters = Array.prototype.slice.call(svg.querySelectorAll(':scope > path:not([mask])'));
    letters.sort(function (a, b) { return a.getBBox().x - b.getBBox().x; });
    var icon = document.createElementNS(NS, 'g');
    var use = svg.querySelector(':scope > use');
    svg.insertBefore(icon, use);
    icon.appendChild(use);
    icon.appendChild(svg.querySelector(':scope > path[mask]'));
    var ib = icon.getBBox(), ix = ib.x + ib.width / 2, iy = ib.y + ib.height / 2;
    // the G is the first letter reaching past the arrow's centre (the arrow sits inside it)
    var G = letters.filter(function (p) { var q = p.getBBox(); return q.x + q.width > ix; })[0];
    var gb = G.getBBox();
    var cx = (Math.min(gb.x, ib.x) + Math.max(gb.x + gb.width, ib.x + ib.width)) / 2;
    var cy = (Math.min(gb.y, ib.y) + Math.max(gb.y + gb.height, ib.y + ib.height)) / 2;
    // arrow and G share one pivot, so they move as a single mark
    [G, icon].forEach(function (el) { el.style.transformOrigin = cx + 'px ' + cy + 'px'; });
    var ease = 'cubic-bezier(.4,0,.2,1)', out = 'cubic-bezier(.22,1,.36,1)';
    var S = 2.6;
    function place(x, y) { return 'translate(' + x + 'px,' + y + 'px) scale(' + S + ')'; }
    var solo = place(112.5 - cx, 16 - cy);
    var from = place(112.5 - cx - 24, 16 - cy + 24);
    var settled = 'translate(0px,0px) scale(1)';
    var T = { duration: 2800, fill: 'both' };

    // arrow glides in, then settles into the logo together with the G
    icon.animate([
      { offset: 0, opacity: 0, transform: from, easing: out },
      { offset: .28, opacity: 1, transform: solo },
      { offset: .52, opacity: 1, transform: solo, easing: ease },
      { offset: 1, opacity: 1, transform: settled }
    ], T);
    G.animate([
      { offset: 0, transform: solo },
      { offset: .52, transform: solo, easing: ease },
      { offset: 1, transform: settled }
    ], T);

    // the solid G sweeps in around the arrow (no outlines)
    var R = 30, C = Math.PI * R;
    var mask = document.createElementNS(NS, 'mask');
    var attrs = { id: 'lgSweep', maskUnits: 'userSpaceOnUse', x: cx - R, y: cy - R, width: R * 2, height: R * 2 };
    for (var k in attrs) mask.setAttribute(k, attrs[k]);
    var ring = document.createElementNS(NS, 'circle');
    attrs = { r: R / 2, fill: 'none', stroke: '#fff', 'stroke-width': R,
      transform: 'translate(' + cx + ' ' + cy + ') scale(1 -1) rotate(40)' };
    for (k in attrs) ring.setAttribute(k, attrs[k]);
    ring.style.strokeDasharray = C + ' ' + C;
    mask.appendChild(ring);
    svg.appendChild(mask);
    G.setAttribute('mask', 'url(#lgSweep)');
    ring.animate([{ strokeDashoffset: C }, { strokeDashoffset: 0 }],
      { duration: 950, delay: 450, easing: ease, fill: 'both' });

    // the rest of the name opens out
    letters.filter(function (p) { return p !== G; }).forEach(function (p) {
      var q = p.getBBox(), d = q.x + q.width / 2 - cx;
      p.animate([
        { opacity: 0, transform: 'translateX(' + (d < 0 ? 6 : -6) + 'px)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 850, delay: 2350 + Math.abs(d) * 2.2, easing: ease, fill: 'both' });
    });

    // 4. logo leaves, then the columns lift one after another
    root.querySelector('.logo').animate([{ opacity: 1, transform: 'translate3d(0,0,0)' }, { opacity: 0, transform: 'translate3d(0,-24px,0)' }],
      { duration: 550, delay: 3950, easing: ease, fill: 'forwards' });
    var last;
    root.querySelectorAll('i').forEach(function (c, n) {
      last = c.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,-101%,0)' }],
        { duration: 950, delay: 4250 + n * 90, easing: ease, fill: 'forwards' });
    });

    // Give every layer the same clock and a frame to prepare before it moves.
    var animations = root.getAnimations({subtree:true});
    var start = document.timeline.currentTime + 50;
    animations.forEach(animation => { animation.startTime = start; });
    last.finished.then(finish).catch(() => {});
    return () => root.getAnimations({subtree:true}).forEach(animation => animation.cancel());
}
