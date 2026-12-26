// Screenshot for the report (needs npm start).
import { shoot } from './shot.js';
await shoot([{ file: 'report/figures/tool.png', url: 'http://127.0.0.1:4390/', width: 1200, height: 1060, scale: 3, prepare: "document.head.insertAdjacentHTML('beforeend','<style>:root{--ink:#111;--soft:#444;--line:#bbb;--page:#fff;--main:#333;--mark:#bbb;--good:#333;--bad:#999}section{border:1px solid #999}.part.tight .plate{stroke:#666}</style>');document.querySelector('#plan').click();new Promise(r=>setTimeout(r,6000))" }]);
