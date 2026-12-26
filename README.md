# Circuit tolerance lab

Predicts how many built boards of an analog circuit will pass, and which parts must be precise.

**The boards are virtual.** No board was built or measured.

![Tool](report/figures/tool.png)

## Features

- Own circuit simulator: operating point and frequency response, with transistors, diodes and op-amps
- 1000 virtual boards with random part values, transistor gain and temperature
- Search for the few parts that need a better grade
- Four circuits: transistor amplifier, low-pass filter, difference amplifier, 5 V supply

## Results

| Circuit | Cheapest parts | Suggested parts | Better parts needed |
|---|---|---|---|
| Transistor amplifier | 90.6 % pass | 99.7 % | 2 of 8 |
| Low-pass filter | 36.3 % | 99.9 % | 2 of 4 |
| Difference amplifier | 7.3 % | 99.1 % | 4 of 4 |
| 5 V supply | 58.6 % | 100 % | 3 of 4 |

Method and limits: [report](report/report.pdf).

## Run it

Needs Node.js 22 or newer. There are no packages to install.

```
npm start              # http://127.0.0.1:4390
npm test
npm run experiments
```

Developed with AI assistance (Claude).
