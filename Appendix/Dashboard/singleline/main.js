import {loadData} from "../js/data.js";
import {singleLineChart} from "./view.js";

const data = await loadData();
const chart = singleLineChart("#chart", data);
chart.setProgress(data.years.length);
