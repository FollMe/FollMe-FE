import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IoArrowForward } from 'react-icons/io5';
import ArticleHeader from 'components/article/ArticleHeader';
import ReadingProgress from 'components/ReadingProgress';
import PayrollLedgers from 'components/fintech/PayrollLedgers';
import AtmVsTransfer from 'components/fintech/AtmVsTransfer';
import NapasNetting from 'components/fintech/NapasNetting';
import styles from './Fintech.module.scss';
import ArticleContext from 'components/fintech/ArticleContext';
import { BANK_MONEY_CONTEXT } from 'fintech/context';
import { setPageMeta } from 'util/meta';

const SECTIONS = [
  ['khong-co-ket', 'Không có két'],
  ['loi-hua', 'Số dư là lời hứa'],
  ['nhnn', 'Ngân hàng Nhà nước'],
  ['luong-ve', 'Lương về'],
  ['napas', 'NAPAS'],
  ['atm', 'Rút ATM'],
  ['an-chan', 'Ai đảm bảo'],
  ['an-toan', 'Có an toàn không'],
  ['tum-lai', 'Túm lại'],
];

const BALANCE_SHEET = [
  ['Cho vay khách hàng', 'Bạn: 10 triệu'],
  ['Trái phiếu ngân hàng mua vào (ví dụ trái phiếu Chính phủ)', 'Những người gửi khác'],
  ['Số dư tại Ngân hàng Nhà nước', ''],
  ['Tiền mặt trong kho, trong ATM', ''],
  ['Tài sản khác', 'Trái phiếu do chính ngân hàng phát hành'],
];

const SOURCES = [
  ['https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy', 'Money creation in the modern economy', 'Bank of England, 2014'],
  ['https://www.bankofengland.co.uk/explainers/how-is-money-created', 'How is money created?', 'Bank of England'],
  ['https://www.div.gov.vn/dieu-chinh-ty-le-du-tru-bat-buoc', 'Điều chỉnh tỷ lệ dự trữ bắt buộc (Quyết định 1158/QĐ-NHNN)', 'Bảo hiểm tiền gửi Việt Nam'],
  ['https://en.napas.com.vn/digital-payment-handbook-184230614090129016.htm', 'Hạn mức NAPAS FastFund 247', 'NAPAS'],
  ['https://doanhnhan.baophapluat.vn/chua-toi-mua-cao-diem-can-tet-napas-bi-khach-than-phien-khi-nhan-khong-the-chuyen-tien-nhanh-247-79650.html', 'Giao dịch liên ngân hàng qua hệ thống chuyển mạch của NAPAS', 'Báo Pháp Luật Việt Nam'],
  ['https://thitruongtaichinhtiente.vn/chuyen-mach-tai-chinh-ptag.html', 'MDP và NAPAS ký ghi nhớ kết nối hai hệ thống chuyển mạch', 'Thị trường Tài chính Tiền tệ'],
  ['https://cafef.vn/mot-so-giao-dich-chuyen-tien-tren-500-trieu-dong-van-can-it-nhat-4-gio-de-xu-ly-188260802121732413.chn', 'Giao dịch từ 500 triệu đồng qua hệ thống thanh toán điện tử liên ngân hàng', 'CafeF'],
  ['https://vnba.org.vn/vi/han-muc-chi-tra-tien-bao-hiem-tien-gui-tang-len-350-trieu-dong-tu-ngay-13-7-2026-22749.htm', 'Hạn mức chi trả bảo hiểm tiền gửi 350 triệu đồng từ 13/7/2026', 'Hiệp hội Ngân hàng Việt Nam'],
];

function Ext({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export default function BankMoney() {
  useEffect(() => {
    setPageMeta({
      title: 'Tiền của bạn ở ngân hàng thật ra nằm ở đâu?',
      description: 'Số dư trong app ngân hàng là một lời hứa. Đi từ con số trong app xuống tới Ngân hàng Nhà nước: lương về, chuyển qua NAPAS, rút ATM, và ai đảm bảo ngân hàng không ăn chặn.',
    });
  }, []);

  return (
    <>
      <ReadingProgress />
      <div className={`container page ${styles.page}`}>
        <ArticleHeader
          back={{ to: '/fintech', label: 'Kiến thức fintech' }}
          eyebrow="Fintech · Bài nền"
          title="Tiền của bạn ở ngân hàng thật ra nằm ở đâu?"
          subtitle="Bài đầu tiên của mục Fintech. Đi từ con số trong app ngân hàng xuống tới tầng sâu nhất của hệ thống, trước khi sang chuyện tiền trong ví điện tử."
          meta={['Số dư', 'NHNN', 'NAPAS']}
        />

        <ArticleContext {...BANK_MONEY_CONTEXT} />

        <div className={styles.prose} style={{ marginTop: 24 }}>
          <p>Lương vừa về. Bạn mở app ngân hàng, thấy dòng 10.000.000 đ và thở phào.</p>
          <p>Nhưng thử hỏi: 10 triệu đó đang nằm ở đâu? Trong một cái két có dán tên bạn? Ở một góc nào đó trong hệ thống ngân hàng?</p>
          <p>
            Câu trả lời làm nhiều người bất ngờ: con số đó không phải là tiền đang nằm đâu đó. Nó là một lời hứa. Bài này đi từ
            con số trong app xuống tới tầng sâu nhất của hệ thống, từng tầng một.
          </p>
        </div>

        <nav className={styles.toc} aria-label="Mục lục">
          {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>

        <section id="khong-co-ket" className={styles.section}>
          <h2>Không có cái két nào ghi tên bạn</h2>
          <div className={styles.prose}>
            <p>Nhiều người hình dung gửi tiền giống gửi xe. Gửi xe thì bãi giữ đúng chiếc xe của bạn, lúc lấy ra vẫn là chiếc đó.</p>
            <p>
              Gửi tiền thì khác. Khi bạn nộp 10 triệu, số tiền đó trở thành tiền của ngân hàng. Ngân hàng không cất riêng nó cho bạn,
              mà dùng nó như tiền của chính mình.
            </p>
          </div>
        </section>

        <section id="loi-hua" className={styles.section}>
          <h2>Số dư là một lời hứa</h2>
          <div className={styles.prose}>
            <p>Đổi lại, ngân hàng ghi vào sổ một dòng: "nợ bạn 10 triệu". Con số bạn thấy trong app chính là dòng đó.</p>
            <p>
              Nói cách khác, thứ bạn đang có không phải 10 triệu tiền, mà là <strong>quyền đòi tiền</strong> (claim): quyền đòi ngân
              hàng trả bạn 10 triệu. Với ngân hàng, đó là một khoản nợ.
            </p>
            <p>Nhìn vào bảng cân đối kế toán của ngân hàng, bạn sẽ thấy mình nằm ở cột bên phải, cột ngân hàng nợ:</p>
          </div>
          <div className={styles.tableWrap} style={{ maxWidth: 'var(--reading)', margin: '8px 0 20px' }}>
            <table className={styles.table}>
              <thead><tr><th>Ngân hàng có (tài sản)</th><th>Ngân hàng nợ (liability)</th></tr></thead>
              <tbody>
                {BALANCE_SHEET.map(([asset, liability]) => (
                  <tr key={asset}><td>{asset}</td><td>{liability}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.prose}>
            <p>
              Vậy tiền thật nằm ở đâu? Ở cột bên trái. Tiền của bạn không nằm riêng ở chỗ nào cả. Đứng sau lời hứa là toàn bộ tài
              sản của ngân hàng: các khoản cho vay, trái phiếu, và một phần nhỏ là tiền do chính Ngân hàng Nhà nước phát hành: tiền
              mặt và số dư của ngân hàng tại Ngân hàng Nhà nước.
            </p>
          </div>
        </section>

        <section id="nhnn" className={styles.section}>
          <h2>Tầng cuối: Ngân hàng Nhà nước</h2>
          <div className={styles.prose}>
            <p>
              Ngân hàng Nhà nước Việt Nam (NHNN) là ngân hàng trung ương, có thể hiểu là "ngân hàng của các ngân hàng". Bạn không mở
              tài khoản ở NHNN được, nhưng ngân hàng nào cũng có tài khoản ở đó. NHNN phát hành tiền mặt, giữ sổ tài khoản của các
              ngân hàng, đặt ra luật chơi và giám sát các ngân hàng.
            </p>
            <p>
              Trong cột tài sản ở trên, khoản cho vay và trái phiếu không dùng để trả bạn ngay được. Khi bạn rút tiền hay chuyển tiền
              đi, ngân hàng phải trả bằng tiền thật. Và tiền thật chỉ có hai dạng, cả hai đều do NHNN phát hành:
            </p>
          </div>
          <ol className={styles.layers}>
            <li>
              <span className={styles.layerNo}>1</span>
              <div>
                <strong>Tiền mặt</strong>
                <p>Tờ tiền trong kho và trong ATM. Tờ tiền thật ra cũng là một lời hứa, lời hứa của NHNN, in ra giấy.</p>
              </div>
            </li>
            <li>
              <span className={styles.layerNo}>2</span>
              <div>
                <strong>Số dư tại NHNN</strong>
                <p>Con số trên sổ của NHNN, tức khoản NHNN nợ ngân hàng đó.</p>
              </div>
            </li>
          </ol>
          <div className={styles.prose} style={{ marginTop: 20 }}>
            <p>
              Hai dạng này đổi qua lại được. Ngân hàng cần tiền mặt nạp ATM thì đổi từ NHNN: số dư tại NHNN giảm, tiền mặt trong kho
              tăng đúng bằng đó.
            </p>
            <p>
              Dưới NHNN không còn tầng nào nữa. Tiền của NHNN có giá trị vì luật quy định và vì tất cả chúng ta cùng chấp nhận nó,
              không có vàng hay két nào đứng sau.
            </p>
            <p>
              Ngân hàng cũng chỉ giữ một phần rất nhỏ tiền gửi dưới dạng số dư tại NHNN, gọi là dự trữ bắt buộc. Với tiền gửi không
              kỳ hạn và kỳ hạn dưới 12 tháng, tỷ lệ này là 3% ở phần lớn ngân hàng
              (<Ext href="https://www.div.gov.vn/dieu-chinh-ty-le-du-tru-bat-buoc">Quyết định 1158/QĐ-NHNN</Ext>). Tức là cứ 10 triệu
              bạn gửi, ngân hàng chỉ bắt buộc giữ ít nhất khoảng 300 nghìn ở NHNN.
            </p>
          </div>
        </section>

        <section id="luong-ve" className={styles.section}>
          <h2>Lương về mà không tờ tiền nào di chuyển</h2>
          <div className={styles.prose}>
            <p>
              Giả sử công ty trả lương từ một ngân hàng, còn bạn nhận lương ở một ngân hàng khác. Khi lương về, không có xe chở tiền
              nào chạy giữa hai ngân hàng. Chỉ có ba cuốn sổ đổi số.
            </p>
          </div>
          <PayrollLedgers />
          <div className={styles.prose}>
            <p>
              Cuốn sổ thứ ba là nơi tiền thật sự đi từ ngân hàng của công ty sang ngân hàng của bạn. NHNN không biết bạn là ai. NHNN
              chỉ thấy số dư của từng ngân hàng.
            </p>
          </div>
        </section>

        <section id="napas" className={styles.section}>
          <h2>Chuyển khác ngân hàng: đi qua NAPAS</h2>
          <div className={styles.prose}>
            <p>
              Mỗi lần bạn chuyển tiền trong app sang ngân hàng khác, nếu dưới 500 triệu, lệnh của bạn đi qua NAPAS 247, dịch vụ
              chuyển nhanh liên ngân hàng
              (<Ext href="https://en.napas.com.vn/digital-payment-handbook-184230614090129016.htm">NAPAS</Ext>). Lệnh lớn hơn thì có
              thể đi đường khác.
            </p>
            <p>
              Hiện nay NAPAS gần như độc quyền mảng này: giao dịch liên ngân hàng đều phải đi qua hệ thống chuyển mạch quốc gia của
              NAPAS (<Ext href="https://doanhnhan.baophapluat.vn/chua-toi-mua-cao-diem-can-tet-napas-bi-khach-than-phien-khi-nhan-khong-the-chuyen-tien-nhanh-247-79650.html">Báo Pháp Luật</Ext>).
              Năm 2026, Công ty Thanh toán số Mobifone (MDP) mới ký biên bản ghi nhớ với NAPAS để nghiên cứu kết nối hai hệ thống
              chuyển mạch (<Ext href="https://thitruongtaichinhtiente.vn/chuyen-mach-tai-chinh-ptag.html">Thị trường Tài chính Tiền tệ</Ext>),
              nên sau này có thể không còn chỉ một đường.
            </p>
            <p>
              Điều thú vị: bạn thấy tiền về ngay, nhưng sổ NHNN không ghi từng lệnh. NAPAS cộng dồn cả phiên, bù trừ hai chiều, rồi
              chỉ báo lên NHNN số chênh lệch của mỗi ngân hàng. Ví dụ trong một phiên, khách ngân hàng này chuyển sang ngân hàng kia
              tổng 300 triệu, chiều ngược lại 200 triệu. Sổ NHNN chỉ ghi một lần: bên này −100 triệu, bên kia +100 triệu.
            </p>
          </div>
          <NapasNetting />
          <div className={styles.prose}>
            <p>
              Còn nếu bạn nhận lương cùng ngân hàng với công ty thì sao? Khi đó không cần NAPAS hay NHNN, chỉ một cuốn sổ đổi số: tài
              khoản công ty bớt 10 triệu, tài khoản của bạn thêm 10 triệu. Tiền thật của ngân hàng không đi đâu cả.
            </p>
            <p>
              Đó là lý do nhiều công ty muốn nhân viên mở tài khoản nhận lương cùng ngân hàng. Chuyển trong cùng một cuốn sổ thì
              nhanh hơn, và ít bên tham gia hơn nên ít chỗ có thể trục trặc hơn, dù chuyển khác ngân hàng bây giờ cũng hiếm khi lỗi.
              Ngân hàng cũng thích điều này: lương nằm lại trong ngân hàng, mà không phải ai nhận lương cũng rút ra hay chuyển đi ngay.
            </p>
          </div>
        </section>

        <section id="atm" className={styles.section}>
          <h2>Rút tiền ATM: đổi lời hứa này lấy lời hứa khác</h2>
          <div className={styles.prose}>
            <p>
              Rút 1 triệu ở ATM không phải là lấy "tiền thật" của bạn ra. Bạn đổi lời hứa của ngân hàng lấy tờ tiền giấy, tức lời
              hứa của NHNN.
            </p>
          </div>
          <AtmVsTransfer />
          <div className={styles.prose}>
            <p>
              Tiền trong ATM là tiền mặt ngân hàng đã đổi về từ trước. Lúc bạn rút, chỉ sổ của ngân hàng thay đổi: khoản nợ bạn giảm
              1 triệu, tiền mặt trong ATM cũng giảm 1 triệu. Tức là tiền thật của ngân hàng giảm đúng 1 triệu, y như khi bạn chuyển 1
              triệu sang ngân hàng khác. Khác nhau chỉ ở dạng tiền: chuyển khoản thì ngân hàng mất 1 triệu trong sổ cái của NHNN, còn
              rút ATM thì mất 1 triệu tiền mặt, nên sổ NHNN không đổi gì. Như đã nói ở trên, cả hai đều là tiền thật.
            </p>
            <p>
              Rút bằng thẻ ngân hàng này ở ATM của ngân hàng khác thì sao? Ngân hàng chủ cây ATM ứng tiền mặt ra trước, ngân hàng của
              bạn nợ lại khoản đó, và hai bên chốt sổ với nhau sau, qua NAPAS rồi tới NHNN.
            </p>
          </div>
        </section>

        <section id="an-chan" className={styles.section}>
          <h2>Ai đảm bảo ngân hàng không ăn chặn?</h2>
          <div className={styles.prose}>
            <p>
              Không có ai đứng canh từng giao dịch. Thay vào đó, mỗi giao dịch được ghi ở nhiều cuốn sổ của những bên khác nhau:
              người gửi, ngân hàng gửi, NAPAS, ngân hàng nhận, NHNN. Mỗi bên có lợi ích khác nhau, nên khó có chuyện tất cả cùng đồng
              ý ghi sai một con số. Các cuốn sổ này được đem ra đối chiếu (reconciliation) định kỳ.
            </p>
            <p>Giả sử ngân hàng nhận được 10 triệu nhưng chỉ cộng cho bạn 9 triệu. Nó sẽ bị lộ ở nhiều chỗ:</p>
          </div>
          <ol className={styles.layers}>
            <li>
              <span className={styles.layerNo}>1</span>
              <div>
                <strong>Bạn</strong>
                <p>Thấy thiếu và khiếu nại. Người gửi có biên lai 10 triệu, NAPAS có bản ghi giao dịch.</p>
              </div>
            </li>
            <li>
              <span className={styles.layerNo}>2</span>
              <div>
                <strong>Sổ của chính ngân hàng</strong>
                <p>
                  Không tự cân. Mỗi đồng ghi vào phải ghi ra ở đâu đó (ghi sổ kép, double-entry), nên 1 triệu còn lại phải nằm ở một
                  tài khoản nào đó. Bút toán giả đó chính là bằng chứng.
                </p>
              </div>
            </li>
            <li>
              <span className={styles.layerNo}>3</span>
              <div>
                <strong>Kiểm tra từ bên ngoài</strong>
                <p>Kiểm toán độc lập và thanh tra NHNN chọn mẫu giao dịch rồi lần theo tới từng tài khoản.</p>
              </div>
            </li>
            <li>
              <span className={styles.layerNo}>4</span>
              <div>
                <strong>Răn đe</strong>
                <p>Đây là chiếm đoạt tài sản, tội hình sự, ngân hàng có thể mất giấy phép.</p>
              </div>
            </li>
          </ol>
          <div className={styles.prose} style={{ marginTop: 20 }}>
            <p>
              Nói thật thì về kỹ thuật, ai giữ sổ cũng sửa được sổ. Nếu bạn không khiếu nại, không có gì chặn được ngay lúc đó. Hệ
              thống không nhắm tới chặn 100%, mà nhắm tới chuyện làm sai thì gần như chắc chắn bị phát hiện và bị phạt rất nặng.
            </p>
          </div>
        </section>

        <section id="an-toan" className={styles.section}>
          <h2>Vậy tiền của bạn có an toàn không?</h2>
          <div className={styles.prose}>
            <p>
              Tiền của bạn an toàn không phải vì ngân hàng không thể làm sai, mà vì làm sai thì cái giá quá đắt. Hệ thống ngân hàng
              chạy trên lòng tin, và lòng tin đó được giữ bằng giấy phép, giám sát, kiểm toán và luật.
            </p>
            <p>
              Vì ngân hàng chỉ giữ sẵn một phần nhỏ tiền thật, nếu tất cả mọi người cùng rút một lúc thì không ngân hàng nào trả kịp.
              Lớp bảo vệ cuối cùng cho bạn là bảo hiểm tiền gửi.
            </p>
            <p>
              Từ ngày 13/7/2026, mỗi người được trả tối đa 350 triệu đồng tại mỗi ngân hàng, gồm cả gốc và lãi
              (<Ext href="https://vnba.org.vn/vi/han-muc-chi-tra-tien-bao-hiem-tien-gui-tang-len-350-trieu-dong-tu-ngay-13-7-2026-22749.htm">Thông tư 05/2026/TT-NHNN</Ext>).
              Mức cũ là 125 triệu. Phần vượt hạn mức được xem xét khi xử lý tài sản của ngân hàng, không được đảm bảo trả ngay.
            </p>
          </div>
        </section>

        <section id="tum-lai" className={styles.section}>
          <h2>Túm lại</h2>
          <div className={styles.prose}>
            <p>
              Tiền thật, theo nghĩa gốc nhất, chỉ có hai dạng: tiền mặt, và con số trong sổ cái của NHNN. Con số trong app của bạn là
              lời hứa của ngân hàng sẽ trả bạn bằng một trong hai loại tiền đó.
            </p>
          </div>
          <p className={styles.callout}>
            Chuyển tiền là sửa sổ. Rút tiền là đổi lời hứa này lấy lời hứa khác. Còn cho vay là tạo ra lời hứa mới.
          </p>
        </section>

        <section id="cho-vay" className={styles.section}>
          <h2>Cho vay tạo ra tiền</h2>
          <div className={styles.prose}>
            <p>
              Đây là phần làm nhiều người bất ngờ nhất. Bạn vay ngân hàng 1 tỷ mua nhà. Ngân hàng không lấy 1 tỷ có sẵn ở đâu đó ra
              đưa cho bạn.
            </p>
            <p>Nó tạo ra 1 tỷ mới tinh, chỉ bằng một dòng ghi sổ.</p>
            <p>Và khi bạn trả hết nợ, 1 tỷ đó biến mất.</p>
            <p>Vậy cái gì ngăn ngân hàng cho vay vô hạn? Hẹn bạn ở phần 2, về nợ.</p>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Đọc tiếp</h2>
          <div className={styles.nextReads}>
            <Link to="/fintech/money-movement">
              <span>Money movement</span>
              <strong>Tiền trong ví điện tử thật ra nằm ở đâu?</strong>
              <em>Cùng câu hỏi, nhưng cho ví: ledger, safeguarding account, settlement <IoArrowForward /></em>
            </Link>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Nguồn</h2>
          <ul className={styles.prose} style={{ paddingLeft: 20 }}>
            {SOURCES.map(([href, label, by]) => (
              <li key={href}><Ext href={href}>{label}</Ext>, {by}</li>
            ))}
          </ul>
        </section>

        <p className={styles.disclaimer}>
          Đây là ghi chép của mình, không phải tư vấn tài chính hay pháp lý. Luôn đọc văn bản gốc trước khi dựa vào một điều luật.
        </p>
      </div>
    </>
  );
}
