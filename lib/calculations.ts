export function calculateEMI(principal:number,annualRate:number,years:number){const n=years*12,r=annualRate/1200;return r===0?principal/n:principal*r/(1-Math.pow(1+r,-n))}
export function calculateSIP(monthly:number,annualRate:number,years:number){const n=years*12,r=annualRate/1200;return r===0?monthly*n:monthly*((Math.pow(1+r,n)-1)/r)*(1+r)}
export function calculateLumpsum(principal:number,annualRate:number,years:number){return principal*Math.pow(1+annualRate/100,years)}
export function calculateEligibility(income:number,existing:number,ratio:number,annualRate:number,years:number){const available=Math.max(0,income*ratio/100-existing);return available/calculateEMI(1,annualRate,years)}
