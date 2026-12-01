export interface GuideSection {
  heading: string;
  body: string;
}

export interface Guide {
  id: string;
  title: string;
  summary: string;
  sections: GuideSection[];
}

export const GUIDES: Guide[] = [
  {
    id: 'scam',
    title: 'Nhận diện bẫy việc làm',
    summary: 'Năm dấu hiệu cần dừng lại trước khi nhận việc.',
    sections: [
      {
        heading: 'Yêu cầu đặt cọc hoặc đóng phí',
        body: 'Người tuyển dụng hợp pháp không thu tiền cọc, phí hồ sơ, phí đồng phục hay phí giữ chỗ. Điều 17 Bộ luật Lao động 2019 cấm yêu cầu người lao động bảo đảm bằng tiền hoặc tài sản.',
      },
      {
        heading: 'Giữ giấy tờ tùy thân bản gốc',
        body: 'Chỉ cung cấp bản sao khi thật sự cần. Không giao bản chính CCCD, thẻ sinh viên hoặc văn bằng.',
      },
      {
        heading: 'Việc nhẹ, thu nhập cao bất thường',
        body: 'Mức vài trăm nghìn đồng mỗi ngày cho việc gõ tin nhắn, thả tim hay đánh giá sản phẩm thường là mồi dẫn đến yêu cầu nạp tiền.',
      },
      {
        heading: 'Yêu cầu cài ứng dụng hoặc chuyển khoản trước',
        body: 'Không cài ứng dụng lạ, không đọc mã OTP, không chuyển tiền để "mở khóa" hoa hồng.',
      },
      {
        heading: 'Không có địa chỉ làm việc rõ ràng',
        body: 'Hãy đến xem cơ sở vào ban ngày, đi cùng bạn bè, và chỉ trao đổi tiếp khi biết rõ người quản lý là ai.',
      },
    ],
  },
  {
    id: 'microtask',
    title: 'Kỹ năng xử lý tình huống Micro-Task',
    summary: 'Cách viết câu trả lời ngắn mà thuyết phục, thay cho CV.',
    sections: [
      { heading: 'Đọc kỹ ai đang chờ bạn', body: 'Xác định người bị ảnh hưởng trực tiếp (khách, đồng nghiệp, quản lý) trước khi chọn hành động.' },
      { heading: 'Trả lời theo ba bước', body: 'Việc làm ngay, việc làm tiếp theo, và cách báo lại. Mỗi bước một câu là đủ.' },
      { heading: 'Viết lời nói thật', body: 'Ghi đúng câu bạn sẽ nói với khách. Nhà tuyển dụng đánh giá thái độ qua cách bạn diễn đạt.' },
      { heading: 'Biết giới hạn', body: 'Việc liên quan đến tiền, an toàn thực phẩm hoặc xung đột cần được báo quản lý, không tự quyết.' },
      { heading: 'Chọn ca thành thật', body: 'Chỉ chọn ca bạn chắc chắn đi được. Xem lịch an toàn trước khi đăng ký.' },
    ],
  },
  {
    id: 'rights',
    title: 'Quyền lợi lao động sinh viên',
    summary: 'Những điểm nên thống nhất trước ca làm đầu tiên.',
    sections: [
      { heading: 'Tiền lương tối thiểu theo giờ', body: 'Lương giờ không được thấp hơn mức tối thiểu vùng đang áp dụng tại nơi làm việc. Hãy kiểm tra mức hiện hành trước khi nhận việc.' },
      { heading: 'Thỏa thuận bằng văn bản', body: 'Ghi rõ công việc, ca làm, tiền công, ngày trả và cách chấm dứt. Nếu làm lâu dài, hãy đề nghị ký hợp đồng lao động.' },
      { heading: 'Không phạt tiền tùy tiện', body: 'Điều 127 Bộ luật Lao động 2019 cấm phạt tiền, cắt lương thay cho xử lý kỷ luật lao động. Hãy trao đổi kỹ mọi điều khoản trừ tiền.' },
      { heading: 'Nghỉ giữa ca và làm đêm', body: 'Làm liên tục từ 6 giờ cần được nghỉ giữa giờ. Trên UniWork Safe, không ca nào kết thúc sau 22:00.' },
      { heading: 'Khi có tranh chấp', body: 'Giữ ảnh bảng chấm công, tin nhắn phân ca và biên bản đã ký. Liên hệ phòng công tác sinh viên hoặc cơ quan lao động địa phương.' },
    ],
  },
];
