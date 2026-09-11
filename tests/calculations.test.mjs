import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateEMI,calculateSIP,calculateLumpsum,calculateEligibility} from '../lib/calculations.ts';
test('EMI handles zero interest and a known amortisation example',()=>{assert.equal(calculateEMI(120000,0,1),10000);assert.ok(Math.abs(calculateEMI(100000,12,1)-8884.8788678)<.01)});
test('Investment illustrations include zero-return contributions',()=>{assert.equal(calculateSIP(5000,0,10),600000);assert.equal(calculateLumpsum(100000,0,10),100000);assert.ok(Math.abs(calculateLumpsum(100000,10,2)-121000)<.01)});
test('Eligibility has zero floor when existing EMI exceeds allocation',()=>{assert.equal(calculateEligibility(20000,15000,40,9,10),0);assert.equal(calculateEligibility(50000,5000,40,0,10),1800000)});
