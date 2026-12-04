import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import * as utils from "../js/lib/chart-utils.js";
import {createSvg, revealYearPaths, highlightYearPath, bindHover} from "../js/common.js";

/** One line per year over the months of the year. Returns {setProgress(p), highlight(year)}. */
export function multilineChart(container, data, {width = 800, height = 500, margin = {left: 75, right: 50, top: 50}, onHover} = {}) {
    const {months, years, color, meanOf} = data;
    const svg = createSvg(container, width, height).attr("class", "multiline");
    const chart = svg.append("g");

    const scale = {
        month: d3.scalePoint().domain(months).range([margin.left, width - margin.right]),
        temp: d3.scaleLinear().domain(data.extent).range([height - margin.top, margin.top])
    };

    const line = d3.line()
        .x(d => scale.month(d[0]))
        .y(d => scale.temp(d[1]))
        .defined(d => d[1] !== null && !isNaN(d[1]))
        .curve(d3.curveCatmullRom);

    const lines = chart.selectAll("g.line").data(years).join("g").attr("class", "line");
    const paths = lines.append("path")
        .attr("class", "months")
        .attr("d", d => line(d[1]))
        .style("stroke", d => color(meanOf(d)));

    utils.cartesianAxes().container(chart)
        .xScale(scale.month).yScale(scale.temp)
        .xLabel("Months").yLabel("Anomaly (˚C)")();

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
