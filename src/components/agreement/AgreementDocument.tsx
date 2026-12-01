import { formatDateLong, formatVND } from '../../lib/format';
import type { AgreementDraft, PayCycle } from '../../types';

export const PAY_CYCLES: Record<PayCycle, string> = {
  weekly: 'hằng tuần',
  biweekly: 'hai tuần một lần',
  monthly: 'hằng tháng',
};

const blank = (value: string) => value.trim() || '........................................';

function Article({ title, children }: { title: string; children: string[] }) {
  return (
    <section className="mt-1.5">
      <h3 className="font-bold">{title}</h3>
      {children.map((line) => (
        <p key={line} className="indent-6 text-justify">
          {line}
        </p>
      ))}
    </section>
  );
}

export default function AgreementDocument({ data, createdAt }: { data: AgreementDraft; createdAt: string }) {
  return (
    <article className="a4-sheet card mx-auto w-full max-w-[794px] px-6 py-8 sm:px-14" aria-label="Biên bản thỏa thuận">
      <header className="text-center">
        <p className="font-bold">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
        <p className="font-bold">
          <span className="border-b border-black pb-px">Độc lập – Tự do – Hạnh phúc</span>
        </p>
        <p className="mt-2 text-right italic">
          {blank(data.place)}, {formatDateLong(createdAt)}
        </p>
        <h2 className="mt-2 font-bold" style={{ fontSize: '13pt' }}>
          BIÊN BẢN THỎA THUẬN CÔNG VIỆC BÁN THỜI GIAN
        </h2>
      </header>

      <div className="mt-1.5 italic">
        <p className="indent-6">Căn cứ Bộ luật Dân sự số 91/2015/QH13;</p>
        <p className="indent-6">Căn cứ Bộ luật Lao động số 45/2019/QH14;</p>
        <p className="indent-6">Căn cứ nhu cầu và sự tự nguyện của hai bên, chúng tôi gồm:</p>
      </div>

      <section className="mt-1.5">
        <p>
          <strong>BÊN A (Người tuyển dụng): {blank(data.employerName)}</strong>
        </p>
        <p>
          Đại diện: {blank(data.employerRep)}; Điện thoại: {blank(data.employerPhone)}
        </p>
        <p>Địa chỉ: {blank(data.employerAddress)}</p>
        <p className="mt-1">
          <strong>BÊN B (Sinh viên): {blank(data.studentName)}</strong>
        </p>
        <p>
          Mã số sinh viên: {blank(data.studentId)}; Điện thoại: {blank(data.studentPhone)}
        </p>
        <p>Trường: {blank(data.studentUniversity)}</p>
        <p className="mt-1">Hai bên thống nhất thỏa thuận các nội dung sau:</p>
      </section>

      <Article title="Điều 1. Nội dung công việc và khung thời gian">
        {[
          `Bên B đảm nhận vị trí ${blank(data.position)} tại ${blank(data.workplace)}, bắt đầu ${formatDateLong(data.startDate)}.`,
          `Ca làm: ${blank(data.shiftText)}; ${data.hoursPerWeek} giờ/tuần, tối đa 20 giờ/tuần. Bên A không bố trí ca làm sau 22 giờ 00.`,
        ]}
      </Article>
      <Article title="Điều 2. Tiền công và hình thức chi trả">
        {[
          `Tiền công ${formatVND(data.wage)}/giờ, không thấp hơn mức lương tối thiểu theo giờ tại nơi làm việc, trả ${PAY_CYCLES[data.payCycle]} bằng chuyển khoản hoặc tiền mặt có ký nhận.`,
          'Bên A công khai bảng chấm công cho Bên B đối chiếu trước ngày trả công ít nhất 02 ngày.',
        ]}
      </Article>
      <Article title="Điều 3. Cam kết không đặt cọc và giấy tờ">
        {[
          'Bên A không yêu cầu đặt cọc (0 đồng), không thu bất kỳ khoản phí nào và không giữ bản chính giấy tờ tùy thân, văn bằng, chứng chỉ của Bên B.',
        ]}
      </Article>
      <Article title="Điều 4. Bảo lưu lịch thi">
        {[
          'Khi có lịch thi, Bên B báo trước ít nhất 05 ngày để được đổi hoặc nghỉ ca; Bên A không phạt, không trừ tiền công đã làm và không cho nghỉ việc vì lý do này.',
        ]}
      </Article>
      <Article title="Điều 5. Xử lý vi phạm và chấm dứt thỏa thuận">
        {[
          'Bên A không phạt tiền, không cắt giảm tiền công thay cho việc xử lý vi phạm (Điều 127 Bộ luật Lao động 2019). Khi Bên B vi phạm, Bên A nhắc nhở và lập biên bản ghi nhận có chữ ký của Bên B.',
          'Bên B làm hư hỏng, mất tài sản của Bên A thì bồi thường theo Điều 129 Bộ luật Lao động 2019, sau khi hai bên lập biên bản xác định thiệt hại.',
          'Mỗi bên được chấm dứt thỏa thuận khi báo trước 03 ngày; Bên A thanh toán đủ tiền công cho thời gian đã làm.',
        ]}
      </Article>

      <p className="mt-1.5 indent-6 text-justify">
        Biên bản được lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản và có hiệu lực kể từ ngày ký.
      </p>

      <div className="mt-3 grid grid-cols-2 text-center">
        {[
          { side: 'ĐẠI DIỆN BÊN A', name: data.employerRep },
          { side: 'BÊN B', name: data.studentName },
        ].map(({ side, name }) => (
          <div key={side}>
            <p className="font-bold">{side}</p>
            <p className="italic">(Ký, ghi rõ họ tên)</p>
            <p className="mt-14 font-bold">{name}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
