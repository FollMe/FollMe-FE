import { useState } from 'react';
import clsx from 'clsx';
import { IoRefresh } from 'react-icons/io5';
import styles from './BankMoney.module.scss';

const MODES = [
  { key: 'atm', label: 'Rút ATM', action: 'Rút 1 triệu' },
  { key: 'transfer', label: 'Chuyển khác ngân hàng', action: 'Chuyển 1 triệu' },
];

const START = { you: 10, cash: 200, nhnn: 500 };

/**
 * Withdrawing 1M at the ATM vs sending 1M to another bank. Both cut the
 * bank's real money by 1M; only the form differs.
 */
export default function AtmVsTransfer() {
  const [mode, setMode] = useState('atm');
  const [count, setCount] = useState(0);
  const atm = mode === 'atm';

  const values = {
    you: START.you - count,
    cash: START.cash - (atm ? count : 0),
    nhnn: START.nhnn - (atm ? 0 : count),
  };

  const cards = [
    { key: 'you', title: 'App của bạn', sub: 'Ngân hàng nợ bạn', changes: true },
    { key: 'cash', title: 'Tiền mặt trong ATM', sub: 'Tiền thật, dạng 1', changes: atm },
    { key: 'nhnn', title: 'Số dư tại NHNN', sub: 'Tiền thật, dạng 2', changes: !atm },
  ];

  function switchMode(key) {
    setMode(key);
    setCount(0);
  }

  const current = MODES.find(m => m.key === mode);

  return (
    <div className={styles.box}>
      <div className={styles.bar}>
        <div className={styles.seg} role="tablist" aria-label="Cách lấy 1 triệu ra">
          {MODES.map(m => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={mode === m.key}
              className={clsx(mode === m.key && styles.segOn)}
              onClick={() => switchMode(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.atmCards}>
        {cards.map(c => {
          const moved = count > 0 && c.changes;
          return (
            <div
              key={`${c.key}-${moved ? count : 0}`}
              className={clsx(styles.atmCard, moved && styles.ledgerFlash, count > 0 && !c.changes && styles.atmQuiet)}
            >
              <strong>{c.title}</strong>
              <span>{c.sub}</span>
              <b>{values[c.key]} triệu</b>
              <em>{count === 0 ? '\u00a0' : c.changes ? `−${count} triệu` : 'không đổi'}</em>
            </div>
          );
        })}
      </div>

      <p className={styles.note} key={`${mode}-${count}`}>
        {count === 0
          ? 'Bấm thử để xem cuốn sổ nào đổi số.'
          : atm
            ? `Bạn cầm ${count} triệu tiền giấy, tức lời hứa của NHNN. Tiền thật của ngân hàng giảm ${count} triệu ở dạng tiền mặt, sổ NHNN không đổi.`
            : `Tiền thật của ngân hàng giảm ${count} triệu ở dạng số dư tại NHNN, chuyển sang ngân hàng bên kia. Tiền mặt trong ATM không đổi.`}
      </p>

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => setCount(n => n + 1)} disabled={values.you <= 0}>
          {current.action}
        </button>
        <button type="button" className={styles.reset} onClick={() => setCount(0)} disabled={count === 0}>
          <IoRefresh /> Làm lại
        </button>
      </div>
    </div>
  );
}
