// Bills calendar and payday forecast. A pay cycle runs from payday (the 25th) of the chosen month to the 24th of the next.
// Each bill's amount is its category's actual for the chosen month; the balance steps down as unpaid bills land.

import { BILLS, HOUSEHOLD, PAYDAY, CURRENT_MONTH } from './data.js';
import { categoryRows, addMonths } from './calc.js';

const DAY = 86400000;
const utc = (month, day) => Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, day);

// A bill falls in the cycle of `month`: on or after the 25th it is in `month`, before it in the next month.
export function billDate(month, bill) {
  return bill.day >= PAYDAY ? { month, day: bill.day } : { month: addMonths(month, 1), day: bill.day };
}

// Past cycles (those that ended before the current month's payday) default to paid; the current and future ones to unpaid.
const defaultPaid = (month) => month < CURRENT_MONTH;

export function billList(state, month) {
  const rows = categoryRows(state.entries, month);
  const start = utc(month, PAYDAY);
  return BILLS.map((b) => {
    const due = billDate(month, b);
    const key = `${month}:${b.id}`;
    return {
      ...b, due, key,
      amount: rows.find((r) => r.id === b.category).actual,
      offset: Math.round((utc(due.month, due.day) - start) / DAY),
      paid: key in state.paid ? state.paid[key] : defaultPaid(month),
    };
  }).sort((a, b) => a.offset - b.offset);
}

export function forecast(state, month) {
  const bills = billList(state, month);
  const cycleDays = Math.round((utc(addMonths(month, 1), PAYDAY) - utc(month, PAYDAY)) / DAY);
  const unpaid = bills.filter((b) => !b.paid);
  const total = bills.reduce((t, b) => t + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((t, b) => t + b.amount, 0);
  const stillToPay = total - paidTotal;
  let balance = HOUSEHOLD.takeHome;
  const points = [{ offset: 0, balance }];
  for (const b of unpaid) {
    balance -= b.amount;
    points.push({ offset: b.offset, balance, bill: b });
  }
  return { bills, cycleDays, total, paidTotal, stillToPay, points, endBalance: balance, lowest: balance };
}
