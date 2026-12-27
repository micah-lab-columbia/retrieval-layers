// Figure 7. Reveal the original 1624 x 628 figure in window order. Timings are in milliseconds.
(function harness() {
    const stage = el('memoryFigure'), play = el('memPlay'), seek = el('memSeek'), note = el('memNote');
    const masks = [], length = 14000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = reduce ? length : 0, running = !reduce, inside = false, frame = 0, last = 0;
    const cover = (x, y, w, h, at, d = 450, color = 'white', axis = 'fade') => {
        const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        for (const [k, v] of Object.entries({ x, y, width: w, height: h, fill: color }))
            r.setAttribute(k, v);
        el('memoryMask').appendChild(r);
        masks.push(u => {
            const f = Math.max(0, Math.min(1, (u - at) / d)), a = f * f * (3 - 2 * f);
            if (axis === 'fade')
                r.style.opacity = 1 - a;
            else {
                r.setAttribute(axis === 'x' ? 'x' : 'y', axis === 'x' ? x + w * a : y + h * a);
                r.setAttribute(axis === 'x' ? 'width' : 'height', (axis === 'x' ? w : h) * (1 - a));
            }
        });
    };
    const pink = '#fbe8ee';
    cover(273, 138, 120, 59, 0, 360);
    for (const [y, end, start] of [[195, 536, 2100], [315, 648, 5410]]) {
        cover(327, y, 10, 30, start, 140, 'white', 'y');
        cover(326, y + 29, end - 317, 11, start + 140, 420, 'white', 'x');
        cover(end - 9, y + 39, 18, 20, start + 560, 180, 'white', 'y');
        cover(272, y + 60, 124, 64, start + 1210);
    }
    cover(526, 244, 20, 15, 2870, 170, pink);
    cover(477, 258, 119, 61, 3020, 420, pink);
    cover(638, 364, 20, 15, 6180, 170, pink);
    cover(477, 378, 114, 61, 6300, 280, pink);
    cover(591, 378, 117, 61, 6670, 420, pink);
    cover(270, 458, 740, 42, 8370, 350);
    cover(272, 521, 123, 62, 9810, 400);
    for (const [j, x] of [477, 591, 703, 820, 876].entries())
        cover(x, 520, [114, 112, 117, 56, 120][j], 64, 9160 + 220 * j, 270, pink);
    cover(452, 238, 569, 99, 2720, 360);
    cover(452, 358, 569, 99, 6030, 360);
    cover(453, 501, 568, 103, 8810, 370);
    const labels = [[0, 'C₁ is live. The conversation starts with an empty bank.'], [2100, 'As C₂ opens, the bank stores the keys and values from C₁.'], [5410, 'C₂ joins C₁ in the bank. Both windows are available during C₃.'], [8370, 'The bank grows by one block after each completed window.'], [10500, 'While Cₙ is live, ReLay-LM can retrieve evidence from C₁ through Cₙ₋₁.']];
    function paint() {
        masks.forEach(f => f(t));
        seek.value = t;
        const label = labels.filter(([at]) => at <= t).pop()[1];
        if (note.textContent !== label) {
            note.textContent = label;
            seek.setAttribute('aria-valuetext', label);
        }
    }
    function tick(now) {
        if (last)
            t = Math.min(length, t + Math.min(100, now - last));
        last = now;
        paint();
        if (t === length) {
            running = false;
            sync();
        }
        else
            frame = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        play.textContent = running ? 'Ⅱ  Pause' : t === length ? '↻  Replay' : '▶  Play';
        if (running && inside && !modal.open && !document.hidden)
            frame = requestAnimationFrame(tick);
    }
    play.onclick = () => { if (t === length)
        t = 0; running = !running; paint(); sync(); };
    seek.oninput = () => { running = false; t = Number(seek.value); paint(); sync(); };
    el('memRestart').onclick = () => { t = 0; running = true; paint(); sync(); };
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['open'] });
    new IntersectionObserver(([e]) => { inside = e.isIntersecting; sync(); }, { threshold: .45 }).observe(stage);
    paint();
    sync();
})();
