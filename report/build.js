// Builds report/report.pdf. All results come from report/results.json (npm run experiments).
import { readFileSync } from 'node:fs';
import { build, plot, box, arrow, defs, dia, fig, table, eq, sub, o, n } from './kit.js';
import { DESIGNS } from '../src/designs.js'; import { drawing } from '../src/draw.js';
const R = Object.fromEntries(JSON.parse(readFileSync('report/results.json', 'utf8')).map((r) => [r.key, r])), K = Object.keys(DESIGNS), p1 = (v) => `${v >= 0.99995 ? 100 : (Math.floor(v * 1000 + 1e-9) / 10).toFixed(1)}%`, tight = (r) => Object.entries(r.plan.level).filter(([, v]) => v), A = R.amplifier, F = R.filter, C = Object.fromEntries(A.centre);
const css = '<style>.w{fill:none;stroke:#000;stroke-width:1.2}.plate{fill:none;stroke:#000;stroke-width:2.4}.dot{fill:#000}.body{fill:#fff;stroke:#000;stroke-width:1.3}.cir text{font-size:12px}</style>';
const circuit = (k, s, x) => `<g class="cir" transform="translate(${x} 0) scale(${s})">${drawing(k, DESIGNS[k]).body}</g>`;
const figCir = `<svg viewBox="0 0 700 262">${css}${circuit('amplifier', 0.75, 5)}${circuit('filter', 0.75, 360)}<text x="160" y="256" text-anchor="middle">(a)</text><text x="520" y="256" text-anchor="middle">(b)</text></svg>`;
const flow = `<svg viewBox="0 0 340 322">${defs}
${box(80, 4, 180, 32, 'Use the best grade', 'for every part')}${arrow('M170 36V52')}
${box(80, 54, 180, 32, 'Try a cheaper grade', 'for each part in turn')}${arrow('M170 86V102')}
${box(80, 104, 180, 32, 'Test 1000 virtual boards', 'for each trial')}${arrow('M170 136V152')}
${dia(170, 184, 184, 62, 'Any trial with', '99% good boards?')}${arrow('M170 215V234')}<text x="177" y="228">Yes</text>
${box(80, 236, 180, 28, 'Keep the best trial')}${arrow('M80 250H30V70H78')}
${arrow('M262 184H306V304H262')}<text x="274" y="178">No</text>${box(80, 288, 180, 32, 'Finished: list of', 'parts to buy')}</svg>`;
const hist = (r, h) => r.h.map((c, i) => [r.lo + (i + 0.5) / r.h.length * (r.hi - r.lo), c / 100]).slice(1, -2);
const figHist = plot({ x: [800, 1240], y: [0, 40], xs: [800, 950, 1100], ys: [0, 10, 20, 30, 40], xl: 'Cut-off frequency (Hz)', yl: 'Boards (%)', lines: [{ name: 'Suggested parts', pts: hist(F.planBins) }, { name: 'Cheapest parts', pts: hist(F.cheapBins) }, { name: 'Limits', pts: [[950, 0], [950, 39.9], [1100, 39.9], [1100, 0]], dash: '1.5 2', width: 1 }], legend: { x: 235, y: 40 } });
const body = `
<h2>I. Introduction</h2>
<p>A circuit that works on paper can fail in production, because real parts differ from their printed values. Precise parts solve this but cost more. This project has three aims:</p>
<ul><li>write a circuit simulator for transistor and op-amp circuits;</li><li>predict how many built boards will meet the specification;</li><li>find the few parts that really must be precise.</li></ul>
<h2>II. Simulator</h2>
<p>The simulator writes one current equation per node (modified nodal analysis) [1]:</p>
${eq(`<mo stretchy="false">[</mo><mi>G</mi><mo stretchy="false">]</mo><mo stretchy="false">[</mo><mi>x</mi><mo stretchy="false">]</mo>${o('=')}<mo stretchy="false">[</mo><mi>s</mi><mo stretchy="false">]</mo>`)}
<p>Here <i>G</i> holds the parts, <i>x</i> the unknown voltages and currents, and <i>s</i> the sources. Transistors and diodes are not linear, so the equations are solved again and again until the voltages stop changing. The frequency response uses the same equations with complex numbers.</p>
${fig(figCir, 'Two of the four test circuits: (a) transistor amplifier, (b) low-pass filter.', true)}
${table('Test Circuits and Limits', ['Circuit', 'Specification'], [['Transistor amplifier', 'Gain 22 to 26, collector 5.5 to 7.5 V'], ['Low-pass filter', '950 to 1100 Hz, ±0.5 dB at 500 Hz'], ['Difference amplifier', 'Gain 9.8 to 10.2, rejection above 60 dB'], ['5 V supply', '4.9 to 5.1 V']])}
<p>The simulator was checked against hand formulas: a divider, RC and RLC circuits, the diode equation, transistor gain, the filter and the difference amplifier. All agreed within 1%.</p>
<h2>III. Method</h2>
<p>Each virtual board gets random part values inside the tolerance, a random transistor gain and a temperature from 10 to 50 °C. The search in Fig. 2 then relaxes one part at a time.</p>
${fig(flow, 'Search for the parts that can be cheap.')}
<p>All choices are tested on the same boards, so the comparison is fair. The final list is checked on 10 000 new boards.</p>
<h2>IV. Results</h2>
${table('Boards That Pass (10 000 New Boards)', ['Circuit', 'Cheapest', 'Suggested', 'Better parts'], K.map((k) => [DESIGNS[k].name.replace(', 1 kHz', ''), p1(R[k].cheap), p1(R[k].planned), `${tight(R[k]).length} of ${Object.keys(DESIGNS[k].parts).length}`]))}
${table('Parts That Need a Better Grade', ['Circuit', 'Tolerance'], K.map((k) => [DESIGNS[k].name.replace(', 1 kHz', ''), tight(R[k]).map(([m, v]) => `${m} ${+(DESIGNS[k].parts[m][1][v] * 100).toFixed(1)}%`).join(', ')]))}
<p>All other resistors stay at 5% and all other capacitors at 20%.</p>
<h3>A. Filter</h3>
${fig(figHist, 'Cut-off frequency of 10 000 filters. With the cheapest parts, some lie outside the plot.')}
<p>Only C2 needs 2% and R2 needs 1%. C1 can stay at 20%, because it moves the frequency and the sharpness of the filter in opposite directions, and the two effects nearly cancel.</p>
<h3>B. Difference amplifier</h3>
<p>Every resistor matters. With 1% resistors, only ${p1(R.difference.step)} of the boards reach 60 dB. Three resistors need 0.1%.</p>
<h3>C. Transistor amplifier</h3>
<p>Only RC and RE1 need 1%, because they set the gain. The average gain was not in the middle of the allowed range, so another value of RE1 was also tried. Changing RE1 from 160 to 150 Ω raised the good boards from ${p1(C[160])} to ${p1(C[150])} with the cheapest parts. At 140 Ω it fell to ${p1(C[140])}. Moving the average therefore helped little here, and the two better parts are the real solution.</p>
<h2>V. Interactive Tool</h2>
<p>The tool in Fig. 4 runs in the browser. It shows the circuit, the tolerance of each part and the spread of 1000 boards. “Suggest parts” starts the search of Fig. 2.</p>
${fig('<img src="figures/tool.png" alt="" style="width:70%;display:block;margin:auto">', 'Tool, redrawn in black and white, after “Suggest parts”. Grey parts need a better grade.', true)}
<h2>VI. Limitations</h2>
<ul><li>No board was built or measured.</li><li>Part values are spread evenly inside the tolerance; real batches can differ.</li><li>Aging and part heating are not included.</li><li>The search relaxes one part at a time, so a slightly cheaper list may exist.</li></ul>
<h2>VII. Conclusion</h2>
<p>With the suggested parts, at least ${p1(Math.min(...K.map((k) => R[k].planned)))} of the boards passed in every circuit. In the amplifier and the filter, only two parts needed a better grade. The next step is to build ten boards and compare the measured spread.</p>`;
await build({ title: 'Which Parts Must Be Precise? Tolerance Analysis of Analog Circuits', subtitle: 'A circuit simulator that predicts how many built boards will pass', body,
  abstract: `This project predicts how many boards of an analog circuit will meet their specification and which parts must be precise. It uses its own circuit simulator and thousands of virtual boards. For a low-pass filter, only ${p1(F.cheap)} of the boards passed with the cheapest parts. With a better grade for two of the four parts, ${p1(F.planned)} passed. For a transistor amplifier, two of eight parts were enough. No board was built.`,
  terms: 'Analog circuits, circuit simulation, Monte Carlo methods, tolerance analysis, yield.',
  refs: ['C.-W. Ho, A. Ruehli, and P. Brennan, "The modified nodal approach to network analysis," <i>IEEE Trans. Circuits Syst.</i>, vol. 22, no. 6, pp. 504–509, Jun. 1975.'] });
