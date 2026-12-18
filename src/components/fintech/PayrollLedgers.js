/**
 * Salary paid from the company's bank to yours: three ledgers change, no
 * banknote moves. Used by the "Tiền ngân hàng" article.
 */
export default function PayrollLedgers() {
  const edge = 'var(--border-strong)';
  const accent = 'var(--brand)';
  const ink = 'var(--text)';
  const quiet = 'var(--text-2)';
  const bw = 230, ax = 196, bx = 490, r1 = 76, r1h = 56, r2 = 184, r2h = 72, nx = 196, nw = 524;

  const box = (x, y, w, h, main) => (
    <rect
      x={x} y={y} width={w} height={h} rx="8"
      fill={main ? 'var(--brand-soft)' : 'var(--surface)'}
      stroke={main ? accent : edge}
      strokeWidth={main ? 2 : 1.25}
    />
  );

  return (
    <figure style={{ margin: '20px 0', maxWidth: 760 }}>
      <svg
        viewBox="0 0 760 308"
        role="img"
        aria-label="Lương về tài khoản là ba cuốn sổ đổi số, không tờ tiền nào di chuyển"
        fontSize="13"
        style={{ width: '100%', height: 'auto', fontFamily: 'var(--font-sans)' }}
      >
        <defs>
          <marker id="payroll-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill={edge} />
          </marker>
        </defs>
        <text x="24" y="34" fontSize="15" fontWeight="600" fill={ink}>
          Lương về tài khoản: ba cuốn sổ đổi số, không tờ tiền nào di chuyển
        </text>
        <g fill="none" stroke={edge} strokeWidth="1.25">
          <path d={`M${ax + bw} ${r1 + r1h / 2}H${bx}`} markerEnd="url(#payroll-arrow)" />
          <path d={`M${ax + bw / 2} ${r1 + r1h}V${r2}`} markerEnd="url(#payroll-arrow)" />
          <path d={`M${bx + bw / 2} ${r1 + r1h}V${r2}`} markerEnd="url(#payroll-arrow)" />
        </g>
        <text x={(ax + bw + bx) / 2} y={r1 + r1h / 2 - 8} textAnchor="middle" fontSize="11.5" fill={quiet}>lệnh</text>
        <text x={ax + bw / 2 + 8} y={r1 + r1h + 30} fontSize="11.5" fill={quiet}>ghi sổ</text>
        <text x={bx + bw / 2 + 8} y={r1 + r1h + 30} fontSize="11.5" fill={quiet}>ghi sổ</text>

        <text x="24" y={r1 + 24} fontWeight="600" fill={ink}>Tầng 1</text>
        <text x="24" y={r1 + 42} fontSize="11.5" fill={quiet}>Ngân hàng nợ khách</text>
        <text x="24" y={r2 + 24} fontWeight="600" fill={ink}>Tầng 2</text>
        <text x="24" y={r2 + 42} fontSize="11.5" fill={quiet}>NHNN nợ ngân hàng</text>

        {box(ax, r1, bw, r1h, false)}
        <text x={ax + bw / 2} y={r1 + 24} textAnchor="middle" fontWeight="600" fill={ink}>Sổ ngân hàng của công ty</text>
        <text x={ax + bw / 2} y={r1 + 42} textAnchor="middle" fill={ink}>Công ty: −10 triệu</text>

        {box(bx, r1, bw, r1h, false)}
        <text x={bx + bw / 2} y={r1 + 24} textAnchor="middle" fontWeight="600" fill={ink}>Sổ ngân hàng của bạn</text>
        <text x={bx + bw / 2} y={r1 + 42} textAnchor="middle" fill={ink}>Bạn: +10 triệu</text>

        {box(nx, r2, nw, r2h, true)}
        <text x={nx + nw / 2} y={r2 + 24} textAnchor="middle" fontWeight="600" fill={ink}>Sổ NHNN · nơi tiền thật đi giữa hai ngân hàng</text>
        <text x={nx + nw / 2} y={r2 + 44} textAnchor="middle" fill={ink}>Ngân hàng của công ty: −10 triệu</text>
        <text x={nx + nw / 2} y={r2 + 60} textAnchor="middle" fill={ink}>Ngân hàng của bạn: +10 triệu</text>

        <text x={nx + nw / 2} y={r2 + r2h + 28} textAnchor="middle" fontSize="11.5" fill={quiet}>
          Dưới sổ NHNN không còn tầng nào: đó là tiền pháp định (fiat)
        </text>
      </svg>
      <figcaption style={{ marginTop: 8, fontSize: '1.3rem', color: 'var(--text-3)' }}>
        Lương về từ ngân hàng của công ty sang ngân hàng của bạn
      </figcaption>
    </figure>
  );
}
