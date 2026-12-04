import {loadData} from "./js/data.js";
import {spiralChart} from "./spiral/view.js";
import {singleLineChart} from "./singleline/view.js";
import {multilineChart} from "./multiline/view.js";
import {createAnimation} from "./js/animation.js";
import {yearDisplay} from "./js/common.js";

const data = await loadData();
document.querySelectorAll(".first-year").forEach(e => e.textContent = data.firstYear);
document.querySelectorAll(".last-year").forEach(e => e.textContent = data.lastYear);

const year = yearDisplay('#year', data);
const charts = [];
let animation;

// Hovering a year in any year-based chart highlights it in all charts (only when not animating)
const onHover = y => {
    if (animation.running) return;
    charts.forEach(c => c.highlight(y));
    year.show(y ?? data.lastYear);
};

charts.push(
    singleLineChart("#single", data),
    multilineChart("#multi", data, {onHover}),
    spiralChart("#spiral", data, {onHover})
);

const button = document.querySelector("#start");
const slider = document.querySelector("#speed");
const speedLabel = document.querySelector("#speed-label");
animation = createAnimation(charts, data, {
    speed: +slider.value,
    onProgress: p => year.at(p),
    onStart: () => { button.disabled = true; },
    onEnd: () => { button.disabled = false; button.textContent = "Replay animation"; }
});
button.addEventListener("click", () => animation.start());
slider.addEventListener("input", () => {
    animation.speed = +slider.value;
    speedLabel.textContent = `${slider.value} years/s`;
});
animation.finish();
year.show(data.lastYear);
