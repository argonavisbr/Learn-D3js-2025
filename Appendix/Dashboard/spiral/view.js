import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import * as utils from "../js/lib/chart-utils.js";
import {BACKGROUND, createSvg, revealYearPaths, highlightYearPath, bindHover} from "../js/common.js";

/** Radial chart: one closed line per year. Returns {setProgress(p), highlight(year)}. */
export function spiralChart(container, data, {width = 600, height = 600, margin = 30, onHover} = {}) {
    const {months, years, color, meanOf} = data;
    const svg = createSvg(container, width, height).attr("class", "spiral");
    const chart = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);

    // Add the first value of the next year to the end of each year for continuity
    const closed = years.map((d, i) => [d[0], [...d[1], years[i + 1] ? years[i + 1][1][0] : d[1].at(-1)]]);

    const scaleAngle = d3.scaleLinear().domain([0, months.length]).range([0, 2 * Math.PI]);
    const scaleRadius = d3.scaleLinear()
        .domain([data.extent[0] - .2, data.extent[1] + .1])
        .range([0, width / 2 - margin]);

    const line = d3.lineRadial()
        .angle((d, i) => scaleAngle(i))
        .radius(d => scaleRadius(d[1]))
        .defined(d => d[1] !== null && !isNaN(d[1]));

    const lines = chart.selectAll("g.line").data(closed).join("g").attr("class", "line");
    const paths = lines.append("path")
        .attr("class", "months")
        .attr("d", d => line(d[1]))
        .style("stroke", d => color(meanOf(d)));

    utils.radialAxes().container(chart)
        .aScale(scaleAngle).rScale(scaleRadius)
        .angularData(months).numTicks(10).useGrid(true)
        .backdropColor(BACKGROUND).backdropOpacity(0.8)();

    bindHover(lines, onHover);

    return {
        setProgress(p) {
            revealYearPaths(paths, data, p);
            const i = Math.min(years.length - 1, Math.floor(p));
        },
        highlight(year) {
            highlightYearPath(paths, year);
        }
    };
}
