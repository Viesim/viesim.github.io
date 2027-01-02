/* Records the order of the answers of every question whose totals are kept (game/ui-daily.js). tests/daily.test.js compares against it,
   because the server only knows "answer 2". Run this after giving a changed question a new number in ui-daily.js and server/worker.js. */
const fs = require('fs'), path = require('path'), { SY, UI } = require('./ui-play.js'), hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
const o = {}; for (const id of UI.cloud.ASK) o[id] = hash(SY.EV[id].c.map(x => x.l[0]).join('|'));
fs.writeFileSync(path.join(__dirname, '../tests/asked.json'), JSON.stringify(o, null, 1) + '\n'); console.log(Object.keys(o).length + ' questions recorded');
