import {loadData} from "../js/data.js";
import {yearDisplay} from "../js/common.js";
import {createAnimation} from "../js/animation.js";
import {spiralChart} from "./view.js";

const data = await loadData();
const year = yearDisplay("#year", data);
const chart = spiralChart("#chart", data);
createAnimation([chart], data, {speed: 2, onProgress: p => year.at(p)}).start();
