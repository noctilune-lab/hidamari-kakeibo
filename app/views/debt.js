// #/debt — debt payoff simulator for the sample car loan: payoff month, extra-payment control, interest saved, balance over time.

import { LOAN, CURRENT_MONTH } from '../data.js';
import { compare } from '../loan-calc.js';
import { yen, monthLabel } from '../format.js';
import { pageHead, stat } from '../ui.js';
import { balanceBars } from '../charts.js';

const result = (extra) => {
  const { base, plan, monthsSaved, interestSaved } = compare(extra);
  const marks = plan.rows.filter((r) => r.n % 3 === 0 || r.n === plan.months);
  return `<section class="stats" aria-label="返済シミュレーションの結果">
    ${stat('返済が終わる月', monthLabel(plan.finishMonth), `${plan.months} か月 ／ 毎月 ${yen(plan.pay)}`, 'good')}
    ${stat('利息の合計', yen(plan.interestTotal), `元の計画 ${yen(base.interestTotal)}`)}
    ${stat('減らせる利息', yen(interestSaved), `基本プランとの差`, 'accent')}
    ${stat('早く終わる月数', `${monthsSaved} か月`, `基本プラン ${monthLabel(base.finishMonth)}`)}
    ${stat('支払総額', yen(plan.paidTotal), `元金 ${yen(LOAN.balance)} ＋ 利息`)}
  </section>
  <div class="grid2">
    <section class="card"><h2>残高の推移 <small>${monthLabel(plan.rows[0].month)}〜${monthLabel(plan.finishMonth)}、1本＝1か月</small></h2>
      ${balanceBars(plan.rows, LOAN.balance)}
      <p class="legend">左端は借入残高 ${yen(LOAN.balance)}、右へ行くほど減っていきます。</p></section>
    <section class="card"><h2>3か月ごとの内訳</h2>
      <div class="tablewrap"><table class="ledger"><thead><tr><th>月</th><th class="num">返済額</th><th class="num">うち利息</th><th class="num">残高</th></tr></thead><tbody>
      ${marks.map((r) => `<tr><th scope="row">${monthLabel(r.month)}</th><td class="num">${yen(r.payment)}</td><td class="num">${yen(r.interest)}</td><td class="num">${yen(r.balance)}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="hint">毎月の利息 ＝ 残高 × 年利 ${LOAN.rate}% ÷ 12（円未満は四捨五入）。最後の月は残りを払い切る額です。</p></section>
  </div>`;
};

export function render(state) {
  const extra = state.extra;
  return `${pageHead('借入の返済シミュレーター', 'サンプルの借入1件について、毎月の返済額を増やすと完済がいつになり、利息がいくら減るかを計算します。')}
  <section class="card soft">
    <h2>${LOAN.name} <small>サンプルデータ ／ 月360,000円の支出計画には含みません</small></h2>
    <dl class="loanfacts"><div><dt>借入残高（${monthLabel(CURRENT_MONTH)}末）</dt><dd class="num">${yen(LOAN.balance)}</dd></div>
      <div><dt>毎月の返済額</dt><dd class="num">${yen(LOAN.payment)}</dd></div><div><dt>年利</dt><dd class="num">${LOAN.rate}%</dd></div></dl>
    <div class="extra"><label for="extra-n">毎月の追加返済（円）</label>
      <input type="range" id="extra-r" min="0" max="100000" step="1000" value="${extra}" aria-label="追加返済額のスライダー">
      <input type="number" id="extra-n" min="0" max="500000" step="1000" value="${extra}" inputmode="numeric"></div>
  </section>
  <div id="debt-out">${result(extra)}</div>`;
}

export function bind(root, store) {
  const range = root.querySelector('#extra-r'), num = root.querySelector('#extra-n'), out = root.querySelector('#debt-out');
  const apply = (v) => {
    const extra = Math.min(500000, Math.max(0, Math.round(Number(v) || 0)));
    store.setQuiet({ extra });
    range.value = extra;
    if (document.activeElement !== num) num.value = extra;
    out.innerHTML = result(extra);
  };
  range.addEventListener('input', () => apply(range.value));
  num.addEventListener('input', () => apply(num.value));
}
