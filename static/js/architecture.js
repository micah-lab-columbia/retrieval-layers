// Figure 3. Paths and highlights use the original 1624 x 656 image coordinates.
(function architecture() {
    const root = el('architecture'), svg = el('flow'), play = el('playFlow'), steps = el('flowSteps'), progress = el('progressFlow');
    const slots = [962, 1082, 1226, 1250];
    const docs = [950, 1125, 1334];
    const scenes = [
        ['Encode', 'Encode documents once', 'The bidirectional encoder processes each document independently. Two projections turn its token representations into keys and values in a shared bank.'],
        ['Query', 'Form a query for this token', 'After the 35th self-attention layer, the model projects the current hidden state into retrieval queries. Each query can look for different evidence.'],
        ['Select', 'Find the top-k keys', 'The Retrieval Layer scores keys against the query and selects the highest-scoring entries. The highlighted positions identify which values to read.'],
        ['Read', 'Combine the selected values', 'Softmax turns the selected scores into attention weights. The layer combines the corresponding values and projects the result back to the model’s hidden dimension.'],
        ['Generate', 'Return to the language model', 'The model adds the retrieved information to its residual stream and predicts the next token. It reuses the same bank for the next lookup, starting at Query.'],
    ];
    let index = 0, time = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, visible = false, last = 0, raf = 0;
    const duration = 5500;
    const routes = [
        [
            ...docs.map(x => ['M' + x + ' 581V552', .05, .13]),
            ...docs.map(x => ['M' + x + ' 507V478', .14, .24]),
            ['M950 418V390H1598V306H1561', .24, .53],
            ['M1125 418V390', .24, .31], ['M1334 418V390', .24, .31],
            ['M1598 306V134H1561', .49, .63],
            ['M1467 306H1384', .65, .81], ['M1467 134H1384', .67, .83]
        ],
        [['M171 581V555', .12, .23], ['M171 495V450', .35, .48], ['M171 394V366H370V525H619V460', .56, .84]],
        [['M619 394V330', 0, .22], ['M901 306H643', 0, .22], ['M619 283V253', .27, .39],
            ...slots.map((x, j) => ['M727 222H' + x + 'V157', .48, .74 + .042 * j])],
        [['M901 134H643', .08, .38], ['M619 192V158', .11, .38], ['M596 134H535', .54, .74]],
        [['M441 134H370V316H195', 0, .23], ['M171 366V340', .1, .23], ['M171 293V263', .27, .4], ['M171 207V162', .51, .65], ['M171 102V76', .75, .87]]
    ];
    const lightsByStep = [
        [[0, docs.map(x => [x - 72, 582, 144, 44, 0])], [.10, docs.map(x => [x - 72, 508, 144, 43, 0])], [.22, docs.map(x => [x - 72, 419, 144, 58])], [.50, [[1468, 275, 91, 63]]], [.60, [[1468, 103, 91, 62]]], [.79, [[878, 31, 528, 312, 16]]]],
        [[0, [[27, 582, 288, 44, 0]]], [.2, [[27, 496, 288, 58]]], [.45, [[51, 395, 241, 53]]], [.8, [[574, 395, 91, 63]]]],
        [[0, [[902, 285, 480, 43, 0]]], [.19, [[598, 285, 43, 43, 22]]], [.37, ['top']], [.74, slots.map(x => [x - 12, 112, 24, 43, 0])]],
        [[0, [[902, 112, 480, 43, 0]]], [.35, [[598, 112, 43, 43, 22]]], [.69, [[442, 103, 91, 62]]]],
        [[.16, [[149, 294, 44, 44, 22]]], [.36, [[51, 208, 241, 53]]], [.61, [[27, 103, 288, 57]]], [.83, [[27, 31, 288, 43, 0]]]]
    ];
    let wires = [], glows = [];
    function display() {
        const [, title, body] = scenes[index];
        el('flowTitle').textContent = title;
        el('flowDesc').textContent = body;
        Array.from(steps.children).forEach((b, i) => b.setAttribute('aria-pressed', i === index));
        const shape = r => r === 'top' ? '<path d="M494 247L531 205Q541 194 554 194H685Q698 194 708 205L745 247Q747 251 741 251H498Q492 251 494 247Z"/>' : `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="${r[4] ?? 9}"/>`;
        const boxes = lightsByStep[index].map(([, items]) => items.map(shape).join(''));
        svg.innerHTML = '<defs><mask id="spot"><rect width="1624" height="656" fill="white"/><g fill="black">' + boxes.join('') + '</g></mask></defs><rect width="1624" height="656" fill="white" opacity=".22" mask="url(#spot)"/>' +
            routes[index].map(([d]) => `<g class="wire"><path d="${d}" stroke="#0969b7" stroke-width="4" fill="none" stroke-linejoin="round"/><circle r="6" fill="#0969b7"/></g>`).join('') +
            boxes.map(body => `<g class="lit" fill="none" stroke="#0769b4" stroke-width="4.5" stroke-linejoin="round">${body}</g>`).join('') +
            (index === 2 ? slots.map(x => `<rect class="key" x="${x - 10}" y="287" width="20" height="39" fill="#009afa"/>`).join('') : '');
        glows = Array.from(svg.querySelectorAll('.lit'));
        wires = Array.from(svg.querySelectorAll('.wire'), (g, i) => {
            const p = g.firstElementChild, l = p.getTotalLength(), [, start, end] = routes[index][i];
            p.style.strokeDasharray = l + ' ' + l;
            return [p, g.lastElementChild, l, start, end];
        });
        render();
    }
    function render() {
        const t = time / duration;
        progress.style.width = (index + t) * 20 + '%';
        const clamp = x => Math.max(0, Math.min(1, x));
        glows.forEach((g, k) => {
            const start = lightsByStep[index][k][0], end = lightsByStep[index][k + 1]?.[0] ?? 1.2;
            g.style.opacity = clamp((t - start + .04) / .08) * clamp((end + .05 - t) / .1);
        });
        svg.querySelectorAll('.key').forEach(key => key.style.opacity = .86 * clamp((t - .38) * 8));
        for (const [p, c, l, a, b] of wires) {
            const f = clamp((t - a) / (b - a)), q = p.getPointAtLength(f * l);
            p.style.strokeDashoffset = (1 - f) * l;
            p.style.opacity = f > 0 ? clamp((b + .25 - t) / .2) : 0;
            c.setAttribute('cx', q.x);
            c.setAttribute('cy', q.y);
            c.style.opacity = f > .05 && f < .93 ? 1 : 0;
        }
    }
    function tick(now) {
        time += last ? Math.min(100, now - last) : 0;
        last = now;
        if (time >= duration) {
            if (index === 4) {
                time = duration;
                playing = false;
                render();
                sync();
                return;
            }
            index++;
            time = 0;
            display();
        }
        render();
        raf = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(raf);
        last = 0;
        play.textContent = playing ? 'Ⅱ  Pause' : time >= duration && index === 4 ? '↻  Replay' : '▶  Play';
        if (playing && visible && !document.hidden && !modal.open)
            raf = requestAnimationFrame(tick);
    }
    function jump(i) { index = i; playing = false; time = duration * .95; display(); sync(); glows.forEach(g => g.style.opacity = 1); wires.forEach(([p]) => p.style.opacity = .85); }
    scenes.forEach(([name], i) => { const b = document.createElement('button'); b.textContent = name; b.onclick = () => jump(i); steps.append(b); });
    play.onclick = () => {
        if (!playing && time >= duration * .95) {
            if (time === duration)
                index = 0;
            time = 0;
            display();
        }
        playing = !playing;
        sync();
    };
    el('restartFlow').onclick = () => { index = 0; time = 0; playing = true; display(); sync(); };
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['open'] });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .35 }).observe(el('flowPanel'));
    if (!playing)
        time = duration * .95;
    display();
    sync();
})();
