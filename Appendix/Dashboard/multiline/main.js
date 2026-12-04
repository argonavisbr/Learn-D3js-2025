import {loadData} from "../js/data.js";
import {multilineChart} from "./view.js";

const data = await loadData();
const chart = multilineChart("#chart", data);
chart.setProgress(data.years.length);
