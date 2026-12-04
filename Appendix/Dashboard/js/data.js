import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

// Global temperatures 1940 to 2026 using GISS 1951-1980 baseline
// (Source: https://ourworldindata.org/grapher/global-temperature-anomalies-by-month)
const FILE = new URL("../data/ERA5_Base_1951-1980.csv", import.meta.url).href;

/**
 * Loads the temperature data once and returns all structures shared by the charts:
 * - months: ['Jan', ..., 'Dec']
 * - years:  [[year, [['Jan', t1], ..., ['Dec', t12]]], ...]
 * - color:  color scale based on each year's mean temperature
 * - meanOf(yearEntry): mean temperature for a year
 * - extent: [min, max] of all monthly values
 */
export async function loadData(file = FILE) {
    const csv = await d3.csv(file, d3.autoType);
    const months = csv.columns.slice(1);
    const years = csv.map(obj => [obj.Year, months.map(m => [m, obj[m]])]);

    const meanOf = d => d3.mean(d[1], v => v[1]);
    const color = d3.scaleSequential(d3.interpolateTurbo)
        .domain(d3.extent(years, meanOf));
    const extent = d3.extent(years.flatMap(d => d[1]), v => v[1]);

    return {months, years, color, meanOf, extent, firstYear: years[0][0], lastYear: years.at(-1)[0]};
}
