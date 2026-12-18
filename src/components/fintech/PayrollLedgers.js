import { useState } from 'react';
import clsx from 'clsx';
import usePlayer, { prefersReducedMotion } from './usePlayer';
import PlayerControls from './PlayerControls';
import styles from './BankMoney.module.scss';

const MODES = [
  { key: 'cross', label: 'Khác ngân hàng' },
  { key: 'same', label: 'Cùng ngân hàng' },
];

// Which ledgers are lit, which lines are written, and where the coin sits.
const STEPS = {
  cross: [
    { lit: ['order'], lines: [], coin: 'company', note: 'Công ty bấm trả lương: một lệnh 10 triệu gửi cho bạn. Chưa cuốn sổ nào đổi.' },
    { lit: ['company'], lines: ['company'], coin: 'company', note: 'Ngân hàng của công ty ghi sổ: nợ công ty bớt 10 triệu.' },
    { lit: ['nhnn'], lines: ['company', 'nhnnA'], coin: 'nhnnA', note: 'Ngân hàng của công ty phải trả bằng tiền thật: số dư của nó trong sổ NHNN giảm 10 triệu.' },
    { lit: ['nhnn'], lines: ['company', 'nhnnA', 'nhnnB'], coin: 'nhnnB', note: 'Cùng lúc, số dư của ngân hàng bạn trong sổ NHNN tăng 10 triệu. Đây là chỗ tiền thật đi giữa hai ngân hàng.' },
    { lit: ['you'], lines: ['company', 'nhnnA', 'nhnnB', 'you'], coin: 'you', note: 'Ngân hàng của bạn ghi nợ bạn thêm 10 triệu, và app báo lương về. Ba cuốn sổ đổi số, không tờ tiền nào di chuyển.' },
  ],
  same: [
    { lit: ['order'], lines: [], coin: 'company', note: 'Công ty và bạn dùng chung một ngân hàng. Lệnh trả lương 10 triệu đi vào đúng một cuốn sổ.' },
    { lit: ['company'], lines: ['company'], coin: 'company', note: 'Ngân hàng ghi: nợ công ty bớt 10 triệu.' },
    { lit: ['you'], lines: ['company', 'you'], coin: 'you', note: 'Cùng cuốn sổ đó ghi: nợ bạn thêm 10 triệu. App báo lương về.' },
    { lit: ['nhnn'], lines: ['company', 'you', 'quiet'], coin: 'you', note: 'Sổ NHNN không đổi gì: tiền thật của ngân hàng không đi đâu cả. Không cần NAPAS, không cần NHNN.' },
  ],
};

// Geometry, in viewBox units.
const W = 760;
const BW = 230;
const AX = 196;
const BX = 490;
const R1 = 76;
const R1H = 64;
const R2 = 196;
const R2H = 78;
const NX = 196;
const NW = 524;

const COIN = {
  company: [AX + BW - 24, R1 + 20],
  you: [BX + 24, R1 + 20],
  nhnnA: [NX + 40, R2 + 46],
  nhnnB: [NX + NW - 40, R2 + 62],
};

/**
 * Salary paid from the company's bank to yours, played step by step. With
 * two banks, three ledgers change and the money that moves is a balance at
 * the central bank. With one bank, a single ledger changes.
 */
export default function PayrollLedgers() {
  const [mode, setMode] = useState('cross');
  const steps = STEPS[mode];
  const player = usePlayer(steps.length, { interval: 2600 });
  const step = steps[player.index];
  const same = mode === 'same';
  const fast = prefersReducedMotion();

  const lit = key => step.lit.includes(key);
  const has = key => step.lines.includes(key);
  const [cx, cy] = COIN[step.coin];

  function switchMode(key) {
    setMode(key);
    player.go(0);
  }

  const box = (on, x, y, w, h, main) => (
    <rect
      className={clsx(styles.ledgerBox, on && styles.ledgerLit, main && styles.ledgerMain)}
      x={x} y={y} width={w} height={h} rx="8"
    />
  );

  const line = (key, x, y, text, anchor = 'middle') => (
    <text
      className={clsx(styles.ledgerLine, has(key) && styles.ledgerLineOn)}
      x={x} y={y} textAnchor={anchor}
    >
      {text}
    </text>
  );

  return (
    <figure className={styles.payroll}>
      <div className={styles.bar}>
        <div className={styles.seg} role="tablist" aria-label="Ngân hàng của công ty và của bạn">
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
        <PlayerControls player={player} total={steps.length} label="Chạy từng bước lương về" />
      </div>

      <svg
        viewBox={`0 0 ${W} 316`}
        role="img"
        aria-label="Lương về tài khoản: các cuốn sổ đổi số, không tờ tiền nào di chuyển"
        className={styles.payrollSvg}
      >
        <defs>
          <marker id="payroll-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--border-strong)" />
          </marker>
          <marker id="payroll-arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--brand)" />
          </marker>
        </defs>

        <text x="24" y={R1 + 26} className={styles.tier}>Tầng 1</text>
        <text x="24" y={R1 + 44} className={styles.tierSub}>Ngân hàng nợ khách</text>
        <text x="24" y={R2 + 26} className={styles.tier}>Tầng 2</text>
        <text x="24" y={R2 + 44} className={styles.tierSub}>NHNN nợ ngân hàng</text>

        {same ? (
          <>
            {box(lit('company') || lit('you'), AX, R1, BX + BW - AX, R1H, false)}
            <text x={(AX + BX + BW) / 2} y={R1 + 22} textAnchor="middle" className={styles.boxTitle}>Sổ của ngân hàng chung</text>
            {line('company', AX + BW / 2, R1 + 46, 'Công ty: −10 triệu')}
            {line('you', BX + BW / 2, R1 + 46, 'Bạn: +10 triệu')}
            <path
              d={`M${AX + BW / 2 + 70} ${R1 + 42}H${BX + BW / 2 - 70}`}
              className={clsx(styles.wire, lit('order') && styles.wireOn)}
              markerEnd={`url(#payroll-arrow${lit('order') ? '-on' : ''})`}
            />
            <text x={(AX + BX + BW) / 2} y={R1 + 36} textAnchor="middle" className={styles.wireLabel}>lệnh</text>
          </>
        ) : (
          <>
            <path
              d={`M${AX + BW} ${R1 + R1H / 2}H${BX}`}
              className={clsx(styles.wire, lit('order') && styles.wireOn)}
              markerEnd={`url(#payroll-arrow${lit('order') ? '-on' : ''})`}
            />
            <text x={(AX + BW + BX) / 2} y={R1 + R1H / 2 - 8} textAnchor="middle" className={styles.wireLabel}>lệnh</text>
            <path d={`M${AX + BW / 2} ${R1 + R1H}V${R2}`} className={clsx(styles.wire, has('nhnnA') && styles.wireOn)} markerEnd={`url(#payroll-arrow${has('nhnnA') ? '-on' : ''})`} />
            <path d={`M${BX + BW / 2} ${R1 + R1H}V${R2}`} className={clsx(styles.wire, has('nhnnB') && styles.wireOn)} markerEnd={`url(#payroll-arrow${has('nhnnB') ? '-on' : ''})`} />
            <text x={AX + BW / 2 + 8} y={R1 + R1H + 30} className={styles.wireLabel}>ghi sổ</text>
            <text x={BX + BW / 2 + 8} y={R1 + R1H + 30} className={styles.wireLabel}>ghi sổ</text>

            {box(lit('company'), AX, R1, BW, R1H, false)}
            <text x={AX + BW / 2} y={R1 + 24} textAnchor="middle" className={styles.boxTitle}>Sổ ngân hàng của công ty</text>
            {line('company', AX + BW / 2, R1 + 46, 'Công ty: −10 triệu')}

            {box(lit('you'), BX, R1, BW, R1H, false)}
            <text x={BX + BW / 2} y={R1 + 24} textAnchor="middle" className={styles.boxTitle}>Sổ ngân hàng của bạn</text>
            {line('you', BX + BW / 2, R1 + 46, 'Bạn: +10 triệu')}
          </>
        )}

        {box(lit('nhnn'), NX, R2, NW, R2H, true)}
        <text x={NX + NW / 2} y={R2 + 24} textAnchor="middle" className={styles.boxTitle}>
          Sổ NHNN · nơi tiền thật đi giữa hai ngân hàng
        </text>
        {same ? (
          line('quiet', NX + NW / 2, R2 + 52, 'Không đổi gì')
        ) : (
          <>
            {line('nhnnA', NX + NW / 2, R2 + 46, 'Ngân hàng của công ty: −10 triệu')}
            {line('nhnnB', NX + NW / 2, R2 + 64, 'Ngân hàng của bạn: +10 triệu')}
          </>
        )}

        <text x={NX + NW / 2} y={R2 + R2H + 30} textAnchor="middle" className={styles.wireLabel}>
          Dưới sổ NHNN không còn tầng nào: đó là tiền pháp định (fiat)
        </text>

        <g
          className={styles.payrollCoin}
          style={{ transform: `translate(${cx}px, ${cy}px)`, transition: fast ? 'none' : undefined }}
          aria-hidden="true"
        >
          <circle r="11" />
          <text y="4" textAnchor="middle">đ</text>
        </g>
      </svg>

      <p key={`${mode}-${player.index}`} className={styles.note} aria-live="polite">{step.note}</p>
      <figcaption className={styles.caption}>Lương về từ ngân hàng của công ty sang ngân hàng của bạn</figcaption>
    </figure>
  );
}
