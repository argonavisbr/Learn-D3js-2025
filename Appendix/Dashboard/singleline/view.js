import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import * as utils from "../js/lib/chart-utils.js";
import {createSvg, isValid, fraction} from "../js/common.js";

let clipCount = 0;

/** One continuous line for the whole period. Returns {setProgress(p), highlight(year)}. */
export function singleLineChart(container, data, {width = 800, height = 500, margin = {x: 75, y: 50}} = {}) {
    const {years, color, meanOf} = data;
    const svg = createSvg(container, width, height).attr("class", "singleline");
    const view = svg.append("g").attr("transform", `translate(${margin.x}, ${margin.y})`);
    const innerWidth = width - margin.x * 2, innerHeight = height - margin.y * 2;

    // Points are placed at mid-month
    const points = years.flatMap(([year, ms]) => ms.map((m, i) => [new Date(year, i, 15), m[1]]));
    const yearStart = year => new Date(year, 0, 1);

    const scale = {
        date: d3.scaleTime().clamp(true).range([0, innerWidth])
            .domain([yearStart(data.firstYear), yearStart(data.lastYear + 1)]),
        temp: d3.scaleLinear().range([innerHeight, 0])
            .domain([data.extent[0] - .1, data.extent[1] + .1])
    };

    const line = d3.line().x(d => scale.date(d[0])).y(d => scale.temp(d[1])).defined(isValid);

    const clipId = `single-clip-${clipCount++}`;
    const clip = view.append("defs").append("clipPath").attr("id", clipId)
        .append("rect").attr("x", -2).attr("y", -10).attr("height", innerHeight + 20).attr("width", 0);

    view.append("path").attr("class", "line full").datum(points).attr("d", line)
        .attr("clip-path", `url(#${clipId})`);

    // A thicker segment that highlights a single year
    const marker = view.append("path").attr("class", "line marker");

    utils.cartesianAxes().container(view)
        .xScale(scale.date).yScale(scale.temp)
        .showHorizontalGrid(true)
        .xLabel("Years").yLabel("Anomaly (˚C)")();


    return {
        setProgress(p) {
            const i = Math.min(years.length - 1, Math.floor(p));
            const f = p >= years.length ? 1 : fraction(p, i);
            const x = p <= 0 ? 0 : scale.date(d3.interpolateDate(yearStart(years[i][0]), yearStart(years[i][0] + 1))(f));
            clip.attr("width", x + 2);
            marker.attr("d", null);
        },
        highlight(year) {
            const entry = years.find(d => d[0] === year);
            marker.attr("d", entry ? line(entry[1].map((m, i) => [new Date(year, i, 15), m[1]])) : null)
                  .style("stroke", entry ? color(meanOf(entry)) : null);
        }
    };
}
