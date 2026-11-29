// #/bills — fixed bills for one pay cycle (25th to 24th), paid/unpaid toggles, and the balance forecast they drive.

import { HOUSEHOLD, PAYDAY } from '../data.js';
import { forecast } from '../bills-calc.js';
import { yen, monthLabel, esc } from '../format.js';
import { stepChart } from '../charts.js';
import { pageHead, stat } from '../ui.js';

const dueLabel = (due) => `${Number(due.month.slice(5))}/${due.day}`;

export function render(state) {
  const f = forecast(state, state.month);
  const rows = f.bills.map((b) => `<tr class="${b.paid ? 'isPaid' : ''}">
      <th scope="row">${dueLabel(b.due)}</th><td>${esc(b.name)}</td><td class="num">${yen(b.amount)}</td>
      <td><label class="toggle"><input type="checkbox" data-bill="${b.key}"${b.paid ? ' checked' : ''}><span class="chip ${b.paid ? '' : 'off'}">${b.paid ? '支払い済み' : '未払い'}</span></label></td></tr>`).join('');

  return `${pageHead('支払いカレンダーと残高予測', `${esc(HOUSEHOLD.label)}。給料日（${PAYDAY}日）から翌月${PAYDAY - 1}日までの固定費と、払うたびに下がる残高の見込みです。金額は${monthLabel(state.month)}の費目別実績です。`)}
  <section class="stats" aria-label="固定費の合計">
    ${stat('給料日の手取り', yen(HOUSEHOLD.takeHome), `${monthLabel(state.month)}${PAYDAY}日`)}
    ${stat('固定費5件の合計', yen(f.total), '住居・保険・通信・教育・光熱')}
    ${stat('支払い済み', yen(f.paidTotal), `${f.bills.filter((b) => b.paid).length} 件`, 'good')}
    ${stat('これから払う額', yen(f.stillToPay), `${f.bills.filter((b) => !b.paid).length} 件が未払い`, 'warn')}
    ${stat('サイクル末の予想残高', yen(f.endBalance), '手取り − これから払う額', 'accent')}
  </section>
  <div class="grid2 wide-left">
    <section class="card">
      <h2>固定費の一覧 <small>チェックで支払い済みに切り替え</small></h2>
      <div class="tablewrap"><table class="ledger"><thead><tr><th>期日</th><th>支払い</th><th class="num">金額</th><th>状態</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th colspan="2">合計</th><td class="num">${yen(f.total)}</td><td>未払い ${yen(f.stillToPay)}</td></tr></tfoot></table></div>
      <p class="hint">期日はサンプル家計の設定（家賃27日・保険26日・通信25日・教育10日・光熱15日）。他の費目（食費など）は含みません。</p>
    </section>
    <section class="card">
      <h2>給料日からの残高予測 <small>${monthLabel(state.month)}${PAYDAY}日〜</small></h2>
      ${stepChart(f.points, f.cycleDays, HOUSEHOLD.takeHome, f.bills)}
      <p class="legend">階段の段差＝未払いの固定費が払われる日。支払い済みの分は残高から差し引き済みとして描きません（● 塗り＝未払い、薄い●＝支払い済み）。</p>
    </section>
  </div>`;
}

export function bind(root, store) {
  root.querySelectorAll('[data-bill]').forEach((box) => {
    box.addEventListener('change', () => store.set({ paid: { ...store.get().paid, [box.dataset.bill]: box.checked } }));
  });
}
