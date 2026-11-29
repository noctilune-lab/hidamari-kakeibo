// Debt payoff arithmetic. Monthly interest = balance × annual rate / 12, rounded to whole yen; the payment is
// base + extra, and the last payment is whatever clears the balance.

import { LOAN, CURRENT_MONTH } from './data.js';
import { addMonths } from './calc.js';

export function payoff(extra = 0, loan = LOAN) {
  const pay = loan.payment + extra;
  const rows = [];
  let balance = loan.balance, interestTotal = 0;
  for (let n = 1; balance > 0 && n <= 600; n += 1) {
    const interest = Math.round((balance * loan.rate) / 100 / 12);
    const payment = Math.min(pay, balance + interest);
    const principal = payment - interest;
    if (principal <= 0) return { ok: false, rows, interestTotal, pay };   // payment does not cover interest
    balance -= principal;
    interestTotal += interest;
    rows.push({ n, month: addMonths(CURRENT_MONTH, n), interest, payment, principal, balance });
  }
  const last = rows[rows.length - 1];
  return { ok: true, rows, interestTotal, pay, months: rows.length, finishMonth: last.month, paidTotal: loan.balance + interestTotal };
}

export function compare(extra) {
  const base = payoff(0), plan = payoff(extra);
  return { base, plan, monthsSaved: base.months - plan.months, interestSaved: base.interestTotal - plan.interestTotal };
}
