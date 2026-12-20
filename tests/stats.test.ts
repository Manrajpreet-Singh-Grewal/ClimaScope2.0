import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTimeSeries,
  classifyKpScale,
  computeLinearRegression,
  computeMean,
  computePercentileRank,
  determineVerdict,
} from '../lib/stats';

test('computeMean returns accurate arithmetic mean', () => {
  assert.equal(computeMean([10, 20, 30, 40]), 25);
  assert.equal(computeMean([]), 0);
});

test('computeLinearRegression fits a perfect linear trend with R^2 = 1', () => {
  const pts = [
    { x: 2000, y: 30 },
    { x: 2010, y: 31 },
    { x: 2020, y: 32 },
  ];
  const reg = computeLinearRegression(pts);
  assert.ok(Math.abs(reg.slope - 0.1) < 1e-6);
  assert.ok(Math.abs(reg.rSquared - 1) < 1e-6);
});

test('computePercentileRank matches expected rank position', () => {
  const values = [10, 20, 30, 40, 50];
  assert.equal(computePercentileRank(values, 40), 80);
  assert.equal(computePercentileRank(values, 50), 100);
  assert.equal(computePercentileRank(values, 10), 20);
});

test('analyzeTimeSeries computes slope/decade, anomaly, extremes, and 2017 seam simulation', () => {
  const sample = [
    { year: 2000, value: 38.0 },
    { year: 2005, value: 38.5 },
    { year: 2010, value: 39.0 },
    { year: 2015, value: 39.5 },
    { year: 2016, value: 39.6 },
    { year: 2017, value: 39.7 },
    { year: 2020, value: 40.0 },
    { year: 2025, value: 40.5 },
  ];

  const { stats, series } = analyzeTimeSeries(sample, { simulateModelSeam: true, seamOffset: 0.9 });
  assert.ok(Math.abs(stats.slopePerDecade - 1.0) < 0.05);
  assert.equal(stats.highest.year, 2025);
  assert.equal(stats.lowest.year, 2000);

  const y2016 = series.find((p) => p.year === 2016);
  const y2017 = series.find((p) => p.year === 2017);
  assert.equal(y2016?.seamSimulatedValue, 39.6);
  assert.equal(y2017?.seamSimulatedValue, 40.6);
});

test('determineVerdict accurately classifies verified warming and refuted cooling', () => {
  const warmingSample = Array.from({ length: 20 }, (_, i) => ({
    year: 2000 + i,
    value: 38 + i * 0.1,
  }));
  const { stats } = analyzeTimeSeries(warmingSample);
  const vWarm = determineVerdict('Are summers hotter now?', 'temperature_max', stats);
  assert.equal(vWarm.verdict, 'VERIFIED');
  assert.equal(vWarm.expectedDirection, 'rising');

  const vCool = determineVerdict('Are summers getting cooler?', 'temperature_max', stats);
  assert.equal(vCool.verdict, 'REFUTED');
});

test('classifyKpScale maps geomagnetic thresholds cleanly', () => {
  assert.equal(classifyKpScale(2.5).scale, 'G0');
  assert.equal(classifyKpScale(5.0).scale, 'G1');
  assert.equal(classifyKpScale(6.3).scale, 'G2');
  assert.equal(classifyKpScale(7.1).scale, 'G3');
  assert.equal(classifyKpScale(8.2).scale, 'G4');
  assert.equal(classifyKpScale(9.0).scale, 'G5');
});
