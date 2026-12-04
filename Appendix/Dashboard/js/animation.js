import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

/**
 * Drives all charts from one timeline. Progress p goes linearly from 0 to the number of years;
 * each chart's setProgress(p) draws year i with fraction clamp(p - i, 0, 1).
 * The speed (years per second) can be changed at any time, even while running.
 */
export function createAnimation(charts, data, {speed = 2, onStart, onEnd, onProgress} = {}) {
    const total = data.years.length;
    let timer = null;
    const render = p => { charts.forEach(c => c.setProgress(p)); onProgress?.(p); };

    return {
        get running() { return timer !== null; },
        get speed() { return speed; },
        set speed(value) { speed = value; },
        start() {
            timer?.stop();
            onStart?.();
            let p = 0, last = 0;
            render(0);
            timer = d3.timer(elapsed => {
                p = Math.min(total, p + (elapsed - last) * speed / 1000);
                last = elapsed;
                render(p);
                if (p === total) {
                    timer.stop();
                    timer = null;
                    onEnd?.();
                }
            });
        },
        finish() { render(total); }
    };
}
