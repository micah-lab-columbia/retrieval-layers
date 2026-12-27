// Figure 2. Only cover the colored arrows and cross, leaving the forward pass intact.
(() => {
    const figure = document.getElementById('gradients');
    const image = figure.querySelector('img');
    const canvas = figure.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const play = document.getElementById('gradientPlay');
    const seek = document.getElementById('gradientTime');
    const end = Number(seek.max);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let time = reduced ? end : 0;
    let playing = !reduced;
    let visible = false;
    let frame, last;

    function draw() {
        const fraction = (start, stop) => Math.min(1, Math.max(0, (time - start) / (stop - start)));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        seek.value = time;
        if (time >= 6500) return;

        // Copy neighboring background strips. This preserves the original figure
        // across the green LLM block and the dashed per-query boundary.
        function reveal(x, y, w, h, dx, dy, progress) {
            const width = dy ? Math.ceil(w * (1 - progress)) : w;
            const height = dx ? Math.ceil(h * (1 - progress)) : h;
            if (width && height) {
                ctx.drawImage(image, x + dx, y + dy, width, height, x, y, width, height);
            }
        }

        // RAG: answer -> language model -> discrete prefill boundary.
        reveal(788, 337, 26, 120, -30, 0, fraction(450, 1850));
        reveal(794, 116, 13, 116, 18, 0, fraction(2200, 3250));
        ctx.fillStyle = 'white';
        ctx.fillRect(712, 106, Math.ceil(87 * (1 - fraction(3250, 4100))), 29);

        // ReLay-LM: answer -> retrieval layer -> selected values -> bank -> encoder.
        reveal(1500, 387, 26, 85, -31, 0, fraction(450, 1850));
        reveal(1317, 359, 64, 26, 0, 26, fraction(2200, 3370));
        reveal(1121, 359, 52, 26, 0, 38, fraction(3570, 4750));
        reveal(1056, 260, 26, 44, 30, 0, fraction(5080, 6500));

        // Draw the two strokes only once the RAG gradient has stopped.
        if (time < 4900) {
            ctx.fillStyle = 'white';
            ctx.fillRect(666, 99, 42, 41);
            ctx.strokeStyle = '#f00';
            ctx.lineWidth = 8;
            function stroke(x, delta, progress) {
                ctx.beginPath();
                ctx.moveTo(x, 105);
                ctx.lineTo(x + delta * progress, 105 + 28 * progress);
                ctx.stroke();
            }
            stroke(673, 28, fraction(4140, 4480));
            stroke(701, -28, fraction(4520, 4890));
        }
    }

    function tick(now) {
        if (last) time = Math.min(end, time + (now - last) * animationSpeed);
        last = now;
        draw();
        if (time === end) {
            playing = false;
            sync();
        } else {
            frame = requestAnimationFrame(tick);
        }
    }

    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        play.textContent = playing ? 'Ⅱ  Pause' : time === end ? '↻  Replay' : '▶  Play';
        if (visible && playing && !document.hidden) {
            frame = requestAnimationFrame(tick);
        }
    }

    function start() {
        if (!ctx || image.naturalWidth !== canvas.width || image.naturalHeight !== canvas.height) return;
        figure.querySelector('.memoryControl').hidden = false;
        play.onclick = () => {
            if (time === end) time = 0;
            playing = !playing;
            draw();
            sync();
        };
        seek.oninput = () => {
            time = Number(seek.value);
            playing = false;
            draw();
            sync();
        };
        document.getElementById('gradientReset').onclick = () => {
            time = 0;
            playing = true;
            draw();
            sync();
        };
        document.addEventListener('visibilitychange', sync);
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            sync();
        }, { threshold: 0.55 }).observe(canvas);
        draw();
        sync();
    }

    if (image.complete) start();
    else image.addEventListener('load', start, { once: true });
})();
