import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { IoRefresh } from 'react-icons/io5';
import { prefersReducedMotion } from './usePlayer';
import styles from './BankMoney.module.scss';

const EXAMPLE = [
  { from: 'A', amount: 120 },
  { from: 'B', amount: 150 },
  { from: 'A', amount: 100 },
  { from: 'A', amount: 80 },
  { from: 'B', amount: 50 },
];

const AMOUNTS = [30, 50, 80, 120];

/**
 * One NAPAS session between two banks: each transfer lands in the app at
 * once, but the central bank's ledger only sees the net at cut-off.
 */
export default function NapasNetting() {
  const [transfers, setTransfers] = useState([]);
  // open → settling → settled
  const [phase, setPhase] = useState('open');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const aToB = transfers.filter(t => t.from === 'A').reduce((s, t) => s + t.amount, 0);
  const bToA = transfers.filter(t => t.from === 'B').reduce((s, t) => s + t.amount, 0);
  const net = aToB - bToA;

  function fresh() {
    clearTimeout(timer.current);
    return phase === 'open' ? transfers : [];
  }

  function add(from) {
    const base = fresh();
    const amount = AMOUNTS[base.length % AMOUNTS.length];
    setTransfers([...base, { from, amount }]);
    setPhase('open');
  }

  function example() {
    clearTimeout(timer.current);
    setTransfers(EXAMPLE);
    setPhase('open');
  }

  function settle() {
    setPhase('settling');
    timer.current = setTimeout(() => setPhase('settled'), prefersReducedMotion() ? 0 : 1100);
  }

  function reset() {
    clearTimeout(timer.current);
    setTransfers([]);
    setPhase('open');
  }

  const payer = net > 0 ? 'A' : 'B';
  const amount = Math.abs(net);

  return (
    <div className={styles.box}>
      <div className={styles.napasBanks}>
        {['A', 'B'].map(bank => (
          <div key={bank} className={styles.bank}>
            <strong>Ngân hàng {bank}</strong>
            <button type="button" onClick={() => add(bank)}>
              Khách {bank} chuyển sang {bank === 'A' ? 'B' : 'A'}
            </button>
          </div>
        ))}
      </div>

      <ul className={styles.feed} aria-live="polite">
        {transfers.length === 0 && (
          <li className={styles.feedEmpty}>Bấm vài lệnh chuyển ở trên, hoặc dùng ví dụ trong bài.</li>
        )}
        {transfers.map((t, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <li key={i} className={clsx(styles.feedItem, phase !== 'open' && styles.feedDone)}>
            <span>{t.from} → {t.from === 'A' ? 'B' : 'A'}</span>
            <strong>{t.amount} triệu</strong>
            <em>tiền về app ngay</em>
          </li>
        ))}
      </ul>

      <div className={styles.totals}>
        <div><span>A → B</span><strong>{aToB} triệu</strong></div>
        <div><span>B → A</span><strong>{bToA} triệu</strong></div>
        <div><span>Chênh lệch</span><strong>{amount} triệu</strong></div>
      </div>

      <div
        className={clsx(styles.nhnnBook, phase === 'settling' && styles.nhnnBusy, phase === 'settled' && styles.ledgerFlash)}
        key={phase}
      >
        <div className={styles.nhnnHead}>
          <strong>Sổ NHNN</strong>
          <em>{phase === 'settled' ? '1 bút toán' : 'chưa ghi gì'}</em>
        </div>
        {phase === 'open' && <p>Trong phiên, NHNN chưa thấy lệnh nào. NAPAS đang cộng dồn.</p>}
        {phase === 'settling' && <p>NAPAS bù trừ hai chiều…</p>}
        {phase === 'settled' && (amount === 0 ? (
          <p>Hai chiều bằng nhau, nên sổ NHNN không đổi gì.</p>
        ) : (
          <dl>
            <dt>Ngân hàng {payer}</dt><dd className={styles.minus}>−{amount} triệu</dd>
            <dt>Ngân hàng {payer === 'A' ? 'B' : 'A'}</dt><dd className={styles.plus}>+{amount} triệu</dd>
          </dl>
        ))}
      </div>

      {phase === 'settled' && transfers.length > 0 && (
        <p className={styles.note}>
          {transfers.length} lệnh trong phiên, tổng {aToB + bToA} triệu đi qua NAPAS. Sổ NHNN chỉ ghi một lần
          {amount > 0 ? `, đúng ${amount} triệu chênh lệch` : ''}.
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={settle} disabled={transfers.length === 0 || phase !== 'open'}>
          Chốt phiên
        </button>
        <button type="button" onClick={example}>Ví dụ trong bài</button>
        <button type="button" className={styles.reset} onClick={reset} disabled={transfers.length === 0}>
          <IoRefresh /> Làm lại
        </button>
      </div>
    </div>
  );
}
