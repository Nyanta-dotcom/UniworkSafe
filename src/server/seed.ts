import { DAYS, FIRST_HOUR, HOUR_COUNT, availabilitySnapshot } from '../lib/calc';
import { toDateKey } from '../lib/format';
import type {
  Account,
  Agreement,
  Application,
  BlacklistEntry,
  CellState,
  Conversation,
  Database,
  DayKey,
  Employer,
  Job,
  JobCategory,
  MediaItem,
  Message,
  NewsItem,
  Promotion,
  Review,
  StudentData,
  StudentProfile,
  Timetable,
  Transaction,
} from '../types';
import { DEFAULT_SETTINGS } from './settings';

/* Dữ liệu mẫu hư cấu cho mục đích demo (bối cảnh Đà Nẵng / VNUK). */

const ago = (hours: number): string => new Date(Date.now() - hours * 3600_000).toISOString();

/** Ngày thi tương đối so với hôm nay để dữ liệu mẫu luôn là lịch sắp tới. */
const inDays = (days: number): string => toDateKey(new Date(Date.now() + days * 86_400_000));

const CAMPUS = 'VNUK - Đại học Đà Nẵng';

const an: StudentProfile = {
  id: 'sv-an',
  fullName: 'Nguyễn Văn An',
  studentId: '26010128',
  university: CAMPUS,
  major: 'Khoa học máy tính',
  year: 1,
  phone: '0900000128',
  email: 'an.nguyenvan@sv.vnuk.edu.vn',
  bio: 'Sinh viên năm nhất, mong muốn làm bán thời gian gần trường vào buổi chiều và cuối tuần. Ưu tiên cơ sở tôn trọng lịch thi.',
  trustScore: 4.9,
  weeklyLimit: 20,
};

const haven: Employer = {
  id: 'emp-haven',
  name: 'The Coffee Haven',
  logoText: 'CH',
  category: 'F&B - Quán cà phê',
  managerName: 'Trần Thị Minh Thư',
  phone: '0900000201',
  address: '21 Lê Lợi, phường Hải Châu, TP. Đà Nẵng',
  distanceKm: 0.25,
  campusName: CAMPUS,
  verified: true,
  commitments: ['Không thu tiền cọc', 'Không giữ giấy tờ gốc', 'Đổi ca khi báo lịch thi trước 5 ngày', 'Không phạt tiền, không trừ lương'],
  trustScore: 4.8,
};

const employers: Employer[] = [
  {
    id: 'emp-nhamoc',
    name: 'Quán Cơm Nhà Mộc',
    logoText: 'NM',
    category: 'F&B - Quán ăn',
    managerName: 'Lê Văn Phúc',
    phone: '0900000202',
    address: '76 Quang Trung, phường Hải Châu, TP. Đà Nẵng',
    distanceKm: 0.6,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu tiền cọc', 'Bao một bữa ăn mỗi ca'],
    trustScore: 4.6,
  },
  {
    id: 'emp-trangmoi',
    name: 'Nhà sách Trang Mới',
    logoText: 'TM',
    category: 'Bán lẻ - Sách và văn phòng phẩm',
    managerName: 'Phạm Ngọc Hà',
    phone: '0900000203',
    address: '132 Lê Duẩn, phường Hải Châu, TP. Đà Nẵng',
    distanceKm: 0.9,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu tiền cọc', 'Xếp ca theo lịch học từng tuần'],
    trustScore: 4.7,
  },
  {
    id: 'emp-phoxanh',
    name: 'Cửa hàng tiện lợi Phố Xanh',
    logoText: 'PX',
    category: 'Bán lẻ - Cửa hàng tiện lợi',
    managerName: 'Võ Quốc Đạt',
    phone: '0900000204',
    address: '45 Nguyễn Chí Thanh, phường Hải Châu, TP. Đà Nẵng',
    distanceKm: 1.4,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu tiền cọc', 'Chấm công điện tử'],
    trustScore: 4.3,
  },
  {
    id: 'emp-saomai',
    name: 'Trung tâm Gia sư Sao Mai',
    logoText: 'SM',
    category: 'Giáo dục - Gia sư',
    managerName: 'Đặng Thu Trang',
    phone: '0900000205',
    address: '210 Phan Châu Trinh, phường Hải Châu, TP. Đà Nẵng',
    distanceKm: 1.8,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu phí nhận lớp', 'Nghỉ dạy trong tuần thi có báo trước'],
    trustScore: 4.5,
  },
  {
    id: 'emp-sacmau',
    name: 'Tiệm in Sắc Màu',
    logoText: 'SC',
    category: 'Dịch vụ - In ấn',
    managerName: 'Huỳnh Minh Khoa',
    phone: '0900000206',
    address: '18 Hải Phòng, phường Hải Châu, TP. Đà Nẵng',
    distanceKm: 0.8,
    campusName: CAMPUS,
    verified: false,
    commitments: ['Trả lương theo tuần'],
    trustScore: 4.0,
  },
];

const imageJobs: Omit<Job, 'status'>[] = [
  {
    id: 'job-highlands',
    category: 'fnb',
    imageIds: ['media-highlands'],
    employerId: 'emp-highlands',
    title: 'Nhân viên pha chế và phục vụ bán thời gian',
    wageMin: 25000,
    wageMax: 27000,
    shifts: [
      { label: 'Ca sáng', start: '07:00', end: '11:00' },
      { label: 'Ca chiều', start: '14:00', end: '18:00' },
      { label: 'Ca tối', start: '18:00', end: '22:00' },
    ],
    address: '120 Bạch Đằng, phường Hải Châu',
    distanceKm: 0.9,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Giờ cao điểm, máy tính tiền bị lỗi trong khi một khách mua mang đi đang rất vội. Bạn sẽ nói gì với khách và xử lý theo thứ tự nào?',
    tags: ['Tin mẫu minh họa', 'Được hướng dẫn pha chế', 'Không nhận ca sau 22:00'],
    createdAt: ago(2),
  },
  {
    id: 'job-arena',
    category: 'leisure',
    imageIds: ['media-arena'],
    employerId: 'emp-arena',
    title: 'Nhân viên trực quầy và hỗ trợ khách chơi game',
    wageMin: 24000,
    wageMax: 26000,
    shifts: [
      { label: 'Ca chiều', start: '14:00', end: '18:00' },
      { label: 'Ca tối', start: '18:00', end: '22:00' },
    ],
    address: '57 Nguyễn Văn Linh, phường Hải Châu',
    distanceKm: 1.6,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Hai nhóm khách cùng nhận rằng đã đặt trước một máy PlayStation, cả hai đều đang khó chịu. Bạn kiểm tra và giải quyết thế nào?',
    tags: ['Biết dùng tay cầm là lợi thế', 'Giờ chơi miễn phí ngoài ca'],
    createdAt: ago(7),
  },
  {
    id: 'job-sleepbox',
    category: 'leisure',
    imageIds: ['media-sleepbox'],
    employerId: 'emp-nest',
    title: 'Lễ tân và hỗ trợ buồng ngủ ca ngày',
    wageMin: 24000,
    wageMax: 27000,
    shifts: [
      { label: 'Ca sáng', start: '07:00', end: '12:00' },
      { label: 'Ca chiều', start: '13:00', end: '18:00' },
    ],
    address: '34 Trần Phú, phường Hải Châu',
    distanceKm: 1.1,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Một khách quên mật mã tủ đồ trong khi một khách khác đang phàn nàn tiếng ồn từ buồng bên cạnh. Bạn xử lý việc nào trước và nói gì?',
    tags: ['Không trực đêm', 'Môi trường yên tĩnh'],
    createdAt: ago(11),
  },
];

const imageEmployers: Employer[] = [
  {
    id: 'emp-highlands',
    name: 'Highlands Coffee - chi nhánh Hải Châu',
    logoText: 'HC',
    category: 'F&B - Chuỗi cà phê',
    managerName: 'Quản lý chi nhánh (demo)',
    phone: '0900000207',
    address: '120 Bạch Đằng, phường Hải Châu',
    distanceKm: 0.9,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu tiền cọc', 'Không giữ giấy tờ gốc', 'Đổi ca khi báo lịch thi trước 5 ngày'],
    trustScore: 4.5,
  },
  {
    id: 'emp-arena',
    name: 'Pixel Arena Game Lounge',
    logoText: 'PA',
    category: 'Giải trí - Phòng game',
    managerName: 'Ngô Anh Tuấn',
    phone: '0900000208',
    address: '57 Nguyễn Văn Linh, phường Hải Châu',
    distanceKm: 1.6,
    campusName: CAMPUS,
    verified: false,
    commitments: ['Không thu tiền cọc'],
    trustScore: 4.0,
  },
  {
    id: 'emp-nest',
    name: 'Nest Sleepbox Đà Nẵng',
    logoText: 'NS',
    category: 'Lưu trú - Sleepbox',
    managerName: 'Bùi Hải Yến',
    phone: '0900000209',
    address: '34 Trần Phú, phường Hải Châu',
    distanceKm: 1.1,
    campusName: CAMPUS,
    verified: true,
    commitments: ['Không thu tiền cọc', 'Không phạt tiền, không trừ lương'],
    trustScore: 4.4,
  },
];

const seedMedia: MediaItem[] = [
  { id: 'media-highlands', ownerId: 'emp-highlands', kind: 'store', caption: 'Mặt tiền cửa hàng', src: 'seed:highlands-store.jpg', createdAt: ago(48) },
  { id: 'media-arena', ownerId: 'emp-arena', kind: 'store', caption: 'Khu máy chơi game', src: 'seed:pixel-arena.jpg', createdAt: ago(48) },
  { id: 'media-sleepbox', ownerId: 'emp-nest', kind: 'store', caption: 'Dãy buồng ngủ', src: 'seed:nest-sleepbox.jpg', createdAt: ago(48) },
];

const jobDrafts: Omit<Job, 'status'>[] = [
  {
    id: 'job-barista',
    category: 'fnb',
    imageIds: [],
    employerId: 'emp-haven',
    title: 'Nhân viên pha chế và phục vụ (linh hoạt lịch thi)',
    wageMin: 23000,
    wageMax: 26000,
    shifts: [
      { label: 'Ca sáng', start: '07:00', end: '11:30' },
      { label: 'Ca chiều', start: '13:00', end: '17:00' },
    ],
    address: '21 Lê Lợi, phường Hải Châu',
    distanceKm: 0.25,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Giờ cao điểm, một khách phản ánh bị pha nhầm đồ uống trong khi phía sau còn năm khách đang chờ. Bạn sẽ nói gì và xử lý theo ba bước nào?',
    tags: ['Đào tạo từ đầu', 'Nghỉ theo lịch thi'],
    createdAt: ago(5),
  },
  {
    id: 'job-comtrua',
    category: 'fnb',
    imageIds: [],
    employerId: 'emp-nhamoc',
    title: 'Phục vụ quán cơm giờ trưa',
    wageMin: 23000,
    wageMax: 25000,
    shifts: [{ label: 'Ca trưa', start: '10:30', end: '13:30' }],
    address: '76 Quang Trung, phường Hải Châu',
    distanceKm: 0.6,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Hai bàn cùng gọi một lúc, một bàn báo thiếu món đã gọi từ mười phút trước. Bạn ưu tiên việc nào trước và vì sao?',
    tags: ['Bao ăn trưa', 'Ca ngắn'],
    createdAt: ago(9),
  },
  {
    id: 'job-sach',
    category: 'retail',
    imageIds: [],
    employerId: 'emp-trangmoi',
    title: 'Nhân viên bán hàng và sắp xếp kệ sách',
    wageMin: 24000,
    wageMax: 27000,
    shifts: [
      { label: 'Ca chiều', start: '13:30', end: '17:30' },
      { label: 'Ca tối', start: '17:30', end: '21:30' },
    ],
    address: '132 Lê Duẩn, phường Hải Châu',
    distanceKm: 0.9,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Cuối ca, bạn kiểm quỹ thấy thiếu 50.000đ so với phần mềm. Bạn sẽ làm gì trước khi bàn giao ca?',
    tags: ['Môi trường yên tĩnh', 'Giảm giá sách cho nhân viên'],
    createdAt: ago(20),
  },
  {
    id: 'job-tienloi',
    category: 'retail',
    imageIds: [],
    employerId: 'emp-phoxanh',
    title: 'Thu ngân cửa hàng tiện lợi ca tối',
    wageMin: 25000,
    wageMax: 28000,
    shifts: [{ label: 'Ca tối', start: '17:00', end: '22:00' }],
    address: '45 Nguyễn Chí Thanh, phường Hải Châu',
    distanceKm: 1.4,
    zeroDeposit: true,
    examFlexible: false,
    microTask:
      'Một khách đưa tờ 500.000đ có dấu hiệu bất thường để mua hàng 20.000đ và tỏ ra rất vội. Bạn xử lý thế nào?',
    tags: ['Phụ cấp ca tối'],
    createdAt: ago(30),
  },
  {
    id: 'job-phucvutoi',
    category: 'fnb',
    imageIds: [],
    employerId: 'emp-haven',
    title: 'Phục vụ bàn ca tối cuối tuần',
    wageMin: 25000,
    wageMax: 27000,
    shifts: [{ label: 'Tối cuối tuần', start: '17:30', end: '21:30' }],
    address: '21 Lê Lợi, phường Hải Châu',
    distanceKm: 0.25,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Bạn làm vỡ một chiếc ly và làm ướt túi của khách. Hãy viết lời xin lỗi và hai việc bạn làm ngay sau đó.',
    tags: ['Chỉ thứ Bảy và Chủ nhật'],
    createdAt: ago(48),
  },
  {
    id: 'job-giasu',
    category: 'tutoring',
    imageIds: [],
    employerId: 'emp-saomai',
    title: 'Gia sư Toán cho học sinh lớp 8',
    wageMin: 35000,
    wageMax: 40000,
    shifts: [{ label: 'Tối 2-4-6', start: '18:30', end: '20:30' }],
    address: '210 Phan Châu Trinh, phường Hải Châu',
    distanceKm: 1.8,
    zeroDeposit: true,
    examFlexible: true,
    microTask:
      'Học sinh nói "em không hiểu gì hết" khi học giải phương trình bậc nhất. Bạn sẽ giải thích lại bằng cách nào?',
    tags: ['Dạy một kèm một'],
    createdAt: ago(60),
  },
  {
    id: 'job-phubep',
    category: 'fnb',
    imageIds: [],
    employerId: 'emp-nhamoc',
    title: 'Phụ bếp sơ chế buổi sáng',
    wageMin: 23000,
    wageMax: 24000,
    shifts: [{ label: 'Ca sớm', start: '06:00', end: '09:30' }],
    address: '76 Quang Trung, phường Hải Châu',
    distanceKm: 0.6,
    zeroDeposit: true,
    examFlexible: false,
    microTask:
      'Bạn phát hiện một khay thịt đã sơ chế để ngoài tủ mát từ tối hôm trước. Bạn sẽ làm gì?',
    tags: ['Bao ăn sáng'],
    createdAt: ago(75),
  },
  {
    id: 'job-in',
    category: 'retail',
    imageIds: [],
    employerId: 'emp-sacmau',
    title: 'Phụ việc photocopy và đóng cuốn tài liệu',
    wageMin: 23000,
    wageMax: 25000,
    shifts: [{ label: 'Ca chiều', start: '14:00', end: '18:00' }],
    address: '18 Hải Phòng, phường Hải Châu',
    distanceKm: 0.8,
    zeroDeposit: false,
    examFlexible: true,
    microTask:
      'Khách cần 20 bộ tài liệu trong 15 phút nhưng máy in đang kẹt giấy. Bạn thông báo và xử lý ra sao?',
    tags: ['Gần cổng trường'],
    createdAt: ago(96),
  },
];

interface PeerSeed {
  id: string;
  fullName: string;
  university: string;
  major: string;
  year: number;
  email: string;
  reliabilityScore: number;
}

const peers: PeerSeed[] = [
  {
    id: 'sv-linh',
    fullName: 'Phạm Khánh Linh',
    university: 'Trường ĐH Kinh tế - ĐH Đà Nẵng',
    major: 'Quản trị kinh doanh',
    year: 2,
    email: 'linh.pk@sv.due.edu.vn',
    reliabilityScore: 94,
  },
  {
    id: 'sv-huy',
    fullName: 'Đỗ Gia Huy',
    university: 'Trường ĐH Bách khoa - ĐH Đà Nẵng',
    major: 'Công nghệ thông tin',
    year: 1,
    email: 'huy.dg@sv.dut.edu.vn',
    reliabilityScore: 86,
  },
  {
    id: 'sv-nhi',
    fullName: 'Lê Thảo Nhi',
    university: 'Trường ĐH Ngoại ngữ - ĐH Đà Nẵng',
    major: 'Ngôn ngữ Anh',
    year: 1,
    email: 'nhi.lt@sv.ufl.edu.vn',
    reliabilityScore: 91,
  },
  {
    id: 'sv-khang',
    fullName: 'Trương Minh Khang',
    university: 'Trường ĐH Sư phạm - ĐH Đà Nẵng',
    major: 'Sư phạm Toán',
    year: 3,
    email: 'khang.tm@sv.ued.edu.vn',
    reliabilityScore: 89,
  },
  {
    id: 'sv-vy',
    fullName: 'Nguyễn Tường Vy',
    university: 'Đại học Duy Tân',
    major: 'Du lịch',
    year: 2,
    email: 'vy.nt@sv.duytan.edu.vn',
    reliabilityScore: 78,
  },
];

const applications: Application[] = [
  {
    id: 'app-linh',
    jobId: 'job-barista',
    studentId: 'sv-linh',
    answer:
      'Em xin lỗi khách, xác nhận lại đúng món và làm lại ngay. Em báo đồng nghiệp hỗ trợ hàng chờ, mời khách ngồi và mang đồ ra tận bàn.',
    preferredShifts: ['Ca chiều'],
    status: 'pending',
    createdAt: ago(3),
    availability: [
      { day: 'mon', ranges: ['13:00 - 18:00'] },
      { day: 'wed', ranges: ['13:00 - 17:00'] },
      { day: 'sat', ranges: ['08:00 - 12:00'] },
    ],
    exams: [{ id: 'exam-linh-1', subject: 'Kinh tế vi mô', date: inDays(9) }],
  },
  {
    id: 'app-huy',
    jobId: 'job-barista',
    studentId: 'sv-huy',
    answer:
      'Em sẽ xin lỗi, đổi ly mới cho khách trước rồi quay lại phục vụ hàng chờ theo thứ tự, sau ca ghi lại lỗi để tránh lặp lại.',
    preferredShifts: ['Ca sáng', 'Ca chiều'],
    status: 'approved',
    createdAt: ago(4),
    availability: [
      { day: 'tue', ranges: ['07:00 - 12:00'] },
      { day: 'thu', ranges: ['13:00 - 17:00'] },
    ],
    exams: [],
  },
  {
    id: 'app-vy',
    jobId: 'job-phucvutoi',
    studentId: 'sv-vy',
    answer:
      'Em xin lỗi chị, em lấy khăn khô lau túi ngay, dọn mảnh vỡ để không ai bị đứt tay rồi báo quản lý để hỗ trợ chị.',
    preferredShifts: ['Tối cuối tuần'],
    status: 'pending',
    createdAt: ago(26),
    availability: [
      { day: 'sat', ranges: ['17:00 - 22:00'] },
      { day: 'sun', ranges: ['17:00 - 21:00'] },
    ],
    exams: [{ id: 'exam-vy-1', subject: 'Tiếng Anh du lịch', date: inDays(4) }],
  },
  {
    id: 'app-an-barista',
    jobId: 'job-barista',
    studentId: 'sv-an',
    answer:
      'Em xin lỗi và nhắc lại món khách đã gọi, pha lại ly đúng trong khi báo khách chờ phía sau khoảng hai phút, cuối cùng cảm ơn khách đã góp ý.',
    preferredShifts: ['Ca chiều'],
    status: 'invited',
    createdAt: ago(28),
  },
  {
    id: 'app-an-sach',
    jobId: 'job-sach',
    studentId: 'sv-an',
    answer:
      'Em đếm lại quỹ và đối chiếu hóa đơn, nếu vẫn thiếu thì ghi biên bản bàn giao và báo quản lý ngay, không tự ý bù hay giấu.',
    preferredShifts: ['Ca tối'],
    status: 'pending',
    createdAt: ago(18),
  },
];

const reviewDrafts: Omit<Review, 'authorId'>[] = [
  {
    id: 'rv-1',
    direction: 'student_to_employer',
    targetId: 'emp-haven',
    authorName: 'Phạm Khánh Linh',
    authorVerifiedEdu: true,
    ratings: { onTimePay: 5, examRespect: 5, fairPenalty: 5 },
    comment: 'Lương chuyển đúng ngày mùng 5. Tuần thi giữa kỳ mình được đổi ca mà không bị trừ tiền.',
    createdAt: ago(120),
  },
  {
    id: 'rv-2',
    direction: 'student_to_employer',
    targetId: 'emp-haven',
    authorName: 'Đỗ Gia Huy',
    authorVerifiedEdu: true,
    ratings: { onTimePay: 5, examRespect: 4, fairPenalty: 5 },
    comment: 'Quản lý hướng dẫn kỹ, bảng chấm công gửi trước ngày trả lương để đối chiếu.',
    createdAt: ago(300),
  },
  {
    id: 'rv-3',
    direction: 'student_to_employer',
    targetId: 'emp-nhamoc',
    authorName: 'Lê Thảo Nhi',
    authorVerifiedEdu: true,
    ratings: { onTimePay: 5, examRespect: 4, fairPenalty: 4 },
    comment: 'Ca trưa gọn, có cơm. Muốn đổi ca nên báo sớm vì quán ít người.',
    createdAt: ago(410),
  },
  {
    id: 'rv-4',
    direction: 'student_to_employer',
    targetId: 'emp-phoxanh',
    authorName: 'Trương Minh Khang',
    authorVerifiedEdu: true,
    ratings: { onTimePay: 4, examRespect: 3, fairPenalty: 4 },
    comment: 'Lương đủ nhưng có tháng trễ hai ngày. Mùa thi khó xin đổi ca tối.',
    createdAt: ago(520),
  },
  {
    id: 'rv-5',
    direction: 'student_to_employer',
    targetId: 'emp-trangmoi',
    authorName: 'Nguyễn Tường Vy',
    authorVerifiedEdu: true,
    ratings: { onTimePay: 5, examRespect: 5, fairPenalty: 4 },
    comment: 'Xếp ca theo thời khóa biểu của từng người, không phạt vô lý.',
    createdAt: ago(640),
  },
  {
    id: 'rv-6',
    direction: 'employer_to_student',
    targetId: 'sv-an',
    authorName: 'Nhà sách Trang Mới',
    authorVerifiedEdu: false,
    ratings: { punctuality: 5, shiftCompletion: 5, advanceNotice: 5 },
    comment: 'Đến đúng giờ, bàn giao ca cẩn thận.',
    createdAt: ago(200),
  },
  {
    id: 'rv-7',
    direction: 'employer_to_student',
    targetId: 'sv-an',
    authorName: 'Quán Cơm Nhà Mộc',
    authorVerifiedEdu: false,
    ratings: { punctuality: 5, shiftCompletion: 5, advanceNotice: 5 },
    comment: 'Hoàn thành đủ các ca đã nhận, thái độ tốt.',
    createdAt: ago(700),
  },
  {
    id: 'rv-8',
    direction: 'employer_to_student',
    targetId: 'sv-an',
    authorName: 'Trung tâm Gia sư Sao Mai',
    authorVerifiedEdu: false,
    ratings: { punctuality: 5, shiftCompletion: 5, advanceNotice: 4 },
    comment: 'Dạy đúng lịch. Lần đổi buổi nên báo sớm hơn một chút.',
    createdAt: ago(900),
  },
];

const blacklist: BlacklistEntry[] = [
  {
    id: 'bl-1',
    kind: 'phone',
    value: '0900000911',
    reason: 'Yêu cầu chuyển 350.000đ phí làm thẻ cộng tác viên trực tuyến rồi chặn liên lạc.',
    reports: 42,
    createdAt: ago(6),
  },
  {
    id: 'bl-2',
    kind: 'fanpage',
    value: 'Việc Online Tại Nhà 500k',
    reason: 'Dụ làm nhiệm vụ đánh giá sản phẩm, yêu cầu nạp tiền để rút hoa hồng.',
    reports: 31,
    createdAt: ago(30),
  },
  {
    id: 'bl-3',
    kind: 'phone',
    value: '0900000922',
    reason: 'Giữ CCCD bản gốc khi nhận việc phát tờ rơi.',
    reports: 18,
    createdAt: ago(52),
  },
  {
    id: 'bl-4',
    kind: 'link',
    value: 'bit.ly/ctv-chot-don-demo',
    reason: 'Đường dẫn rút gọn yêu cầu cài ứng dụng lạ và cung cấp mã xác thực.',
    reports: 15,
    createdAt: ago(80),
  },
  {
    id: 'bl-5',
    kind: 'phone',
    value: '0900000933',
    reason: 'Thu phí đồng phục và phí hồ sơ trước khi phỏng vấn.',
    reports: 11,
    createdAt: ago(140),
  },
  {
    id: 'bl-6',
    kind: 'fanpage',
    value: 'Tuyển CTV Tin Nhắn Sinh Viên',
    reason: 'Hứa trả lương theo tin nhắn, bắt đặt cọc để mở tài khoản.',
    reports: 9,
    createdAt: ago(260),
  },
];

const news: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Chiêu trò thu 350.000đ phí làm thẻ cộng tác viên trực tuyến',
    meta: '1 giờ trước, 1.200 sinh viên đã đọc',
    severity: 'danger',
  },
  {
    id: 'news-2',
    title: 'Cơ sở F&B gần VNUK cam kết không phạt tiền, không trừ lương khi đổi ca mùa thi',
    meta: '3 giờ trước, 850 sinh viên quan tâm',
    severity: 'info',
  },
  {
    id: 'news-3',
    title: 'Điều 17 Bộ luật Lao động: không giao bản chính CCCD cho người tuyển dụng',
    meta: '1 ngày trước, 2.400 sinh viên đã đọc',
    severity: 'warning',
  },
  {
    id: 'news-4',
    title: '3 kỹ năng xin đổi ca khi trùng lịch thi đại học',
    meta: '2 ngày trước, 920 sinh viên quan tâm',
    severity: 'info',
  },
];

/** Khung giờ mẫu: [giờ bắt đầu, giờ kết thúc). Tổng số giờ rảnh đúng 11 giờ. */
const STUDY_BLOCKS: Partial<Record<DayKey, [number, number][]>> = {
  mon: [[7, 11]],
  tue: [[8, 11], [13, 15]],
  wed: [[7, 11]],
  thu: [[8, 11], [13, 15]],
  fri: [[7, 11]],
};

const AVAILABLE_BLOCKS: Partial<Record<DayKey, [number, number][]>> = {
  mon: [[13, 17]],
  wed: [[13, 17]],
  sat: [[8, 11]],
};

export function createEmptyTimetable(): Timetable {
  return Object.fromEntries(
    DAYS.map((d) => [d.key, Array.from({ length: HOUR_COUNT }, (): CellState => 'empty')]),
  ) as Timetable;
}

function buildTimetable(study = STUDY_BLOCKS, available = AVAILABLE_BLOCKS): Timetable {
  const build = (day: DayKey): CellState[] =>
    Array.from({ length: HOUR_COUNT }, (_, index) => {
      const hour = FIRST_HOUR + index;
      const within = ([from, to]: [number, number]) => hour >= from && hour < to;
      if (study[day]?.some(within)) return 'study';
      return available[day]?.some(within) ? 'available' : 'empty';
    });
  return Object.fromEntries(DAYS.map((d) => [d.key, build(d.key)])) as Timetable;
}

export function createStudentData(timetable: Timetable = createEmptyTimetable()): StudentData {
  return {
    timetable,
    exams: [],
    calculator: { credits: 16, wage: 24000, hoursPerWeek: 16, tuitionPerCredit: 650000 },
    checklist: [false, false, false, false, false],
    savedJobIds: [],
  };
}

const peerDetails: Record<string, { phone: string; studentId: string }> = {
  'sv-linh': { phone: '0900000131', studentId: '25110231' },
  'sv-huy': { phone: '0900000132', studentId: '26100432' },
  'sv-nhi': { phone: '0900000133', studentId: '26140133' },
  'sv-khang': { phone: '0900000134', studentId: '24090334' },
  'sv-vy': { phone: '0900000135', studentId: '25210535' },
};

const peerProfiles: StudentProfile[] = peers.map(({ reliabilityScore, ...peer }) => ({
  ...peer,
  ...peerDetails[peer.id],
  bio: 'Sinh viên tại Đà Nẵng, đang tìm việc bán thời gian phù hợp lịch học.',
  trustScore: reliabilityScore / 20,
  weeklyLimit: 20,
}));

/* ------------------------------------------------------------------ */
/* Tài khoản demo. Chỉ dùng cho bản chạy cục bộ, không phải bí mật.    */
/* ------------------------------------------------------------------ */
export const DEMO_PASSWORD = 'UniWork@2026';
const DEMO_SALT = 'uws-demo-salt';
const DEMO_HASH = '8213f41bf9919153dc8fe68b0c0b8cb7a3348371736d3cb80a99bc46e531e612';

const studentEmails: Record<string, string> = Object.fromEntries(
  [an, ...peerProfiles].map((p) => [p.id, p.email]),
);

const employerEmails: Record<string, string> = {
  'emp-haven': 'quanly@coffeehaven.example',
  'emp-nhamoc': 'quanly@comnhamoc.example',
  'emp-trangmoi': 'quanly@sachtrangmoi.example',
  'emp-phoxanh': 'quanly@phoxanh.example',
  'emp-saomai': 'quanly@giasusaomai.example',
  'emp-sacmau': 'quanly@insacmau.example',
  'emp-highlands': 'tuyendung.haichau@highlands.demo.example',
  'emp-arena': 'quanly@pixelarena.example',
  'emp-nest': 'quanly@nestsleepbox.example',
};

/** Tài khoản hiển thị thành nút đăng nhập nhanh trên trang đăng nhập. */
export const QUICK_ACCOUNTS = [
  { email: an.email, name: an.fullName, role: 'student', note: 'Có biên bản đang chờ đồng ý' },
  { email: peers[0].email, name: peers[0].fullName, role: 'student', note: 'Có bài nộp đang chờ duyệt' },
  { email: employerEmails['emp-haven'], name: haven.name, role: 'recruiter', note: 'Có ứng viên và lịch thi cần xếp' },
  { email: employerEmails['emp-highlands'], name: 'Highlands Coffee (mẫu)', role: 'recruiter', note: 'Có tin đang quảng bá và tin nhắn' },
  { email: employerEmails['emp-arena'], name: 'Pixel Arena Game Lounge', role: 'recruiter', note: 'Chưa xác minh nên chưa quảng bá được' },
] as const;

const account = (profileId: string, email: string, role: Account['role']): Account => ({
  id: `acc-${profileId}`,
  email,
  passwordSalt: DEMO_SALT,
  passwordHash: DEMO_HASH,
  role,
  profileId,
  onboarded: false,
  createdAt: ago(1000),
});

const authorIds: Record<string, string> = {
  'Phạm Khánh Linh': 'sv-linh',
  'Đỗ Gia Huy': 'sv-huy',
  'Lê Thảo Nhi': 'sv-nhi',
  'Trương Minh Khang': 'sv-khang',
  'Nguyễn Tường Vy': 'sv-vy',
  'Nhà sách Trang Mới': 'emp-trangmoi',
  'Quán Cơm Nhà Mộc': 'emp-nhamoc',
  'Trung tâm Gia sư Sao Mai': 'emp-saomai',
};

export function createSeedDatabase(): Database {
  const timetable = buildTimetable();
  const exams = [
    { id: 'exam-an-1', subject: 'Giải tích 1', date: inDays(12) },
    { id: 'exam-an-2', subject: 'Nhập môn lập trình', date: inDays(26) },
  ];

  const studentData: Record<string, StudentData> = {
    [an.id]: { ...createStudentData(timetable), exams },
  };
  peerProfiles.forEach((peer) => {
    const seeded = applications.find((a) => a.studentId === peer.id);
    const available = Object.fromEntries(
      (seeded?.availability ?? []).map((d) => [
        d.day,
        d.ranges.map((r) => r.split('-').map((t) => Number(t.trim().slice(0, 2))) as [number, number]),
      ]),
    );
    studentData[peer.id] = { ...createStudentData(buildTimetable({}, available)), exams: seeded?.exams ?? [] };
  });

  // Bài nộp của An gửi kèm lịch rảnh và lịch thi hiện tại.
  const seededApplications = applications.map((a) =>
    a.studentId === an.id ? { ...a, availability: availabilitySnapshot(timetable), exams } : a,
  );

  const highlandsApplication: Application = {
    id: 'app-linh-highlands',
    jobId: 'job-highlands',
    studentId: 'sv-linh',
    answer:
      'Em xin lỗi khách vì phải chờ, ghi món ra giấy và báo giá theo bảng, mời khách thanh toán tiền mặt rồi báo quản lý ca để nhập lại sau.',
    preferredShifts: ['Ca chiều'],
    status: 'pending',
    createdAt: ago(1),
    availability: [{ day: 'mon', ranges: ['13:00 - 18:00'] }, { day: 'wed', ranges: ['13:00 - 18:00'] }],
    exams: studentData['sv-linh']?.exams ?? [],
  };

  const conversations: Conversation[] = [
    {
      id: 'conv-haven-an',
      applicationId: 'app-an-barista',
      studentId: an.id,
      employerId: haven.id,
      createdAt: ago(5),
      lastMessageAt: ago(3),
      studentReadAt: ago(5),
      employerReadAt: ago(3),
    },
    {
      id: 'conv-highlands-linh',
      applicationId: highlandsApplication.id,
      studentId: 'sv-linh',
      employerId: 'emp-highlands',
      createdAt: ago(1),
      lastMessageAt: ago(0.5),
      studentReadAt: ago(0.5),
      employerReadAt: ago(1),
    },
  ];

  const say = (id: string, conversationId: string, senderRole: Message['senderRole'], hours: number, body: string): Message => ({
    id,
    conversationId,
    senderRole,
    body,
    createdAt: ago(hours),
    risk: 'safe',
    riskLabels: [],
  });

  const messages: Message[] = [
    say('msg-1', 'conv-haven-an', 'recruiter', 5, 'Chào An, quán đã gửi biên bản thỏa thuận trong mục Thỏa thuận A4. Em đọc kỹ giúp chị nhé.'),
    say('msg-2', 'conv-haven-an', 'recruiter', 3, 'Nếu đồng ý thì em có thể bắt đầu ca chiều từ tuần sau. Có lịch thi em cứ báo trước.'),
    say('msg-3', 'conv-highlands-linh', 'recruiter', 1, 'Chào Linh, chi nhánh đã nhận bài của em. Em có đi được ca chiều thứ Hai và thứ Tư không?'),
    say('msg-4', 'conv-highlands-linh', 'student', 0.5, 'Dạ em đi được cả hai ngày. Em có thi giữa kỳ tuần tới nên xin báo trước ạ.'),
  ];

  const promotions: Promotion[] = [
    {
      id: 'promo-highlands',
      ownerId: 'emp-highlands',
      target: { type: 'job', jobId: 'job-highlands' },
      packageId: 'standard',
      price: 99000,
      reachGoal: 1000,
      reach: 214,
      startsAt: ago(24),
      endsAt: new Date(Date.now() + 6 * 86_400_000).toISOString(),
    },
    {
      id: 'promo-vy',
      ownerId: 'sv-vy',
      target: { type: 'application', applicationId: 'app-vy' },
      packageId: 'application',
      price: 19000,
      reachGoal: 0,
      reach: 0,
      startsAt: ago(20),
      endsAt: new Date(Date.now() + 29 * 86_400_000).toISOString(),
    },
  ];

  const transactions: Transaction[] = promotions.map((p) => ({
    id: `tx-${p.id}`,
    ownerId: p.ownerId,
    kind: 'purchase',
    amount: p.price,
    description: p.target.type === 'job' ? 'Gói Tiêu chuẩn: tin pha chế và phục vụ' : 'Ưu tiên bài ứng tuyển',
    createdAt: p.startsAt,
  }));

  const interests: Record<string, JobCategory[]> = { [an.id]: ['fnb', 'leisure'], 'sv-linh': ['fnb'] };

  const agreement: Agreement = {
    id: 'agr-an-haven',
    applicationId: 'app-an-barista',
    employerId: haven.id,
    studentProfileId: an.id,
    employerName: haven.name,
    employerRep: haven.managerName,
    employerPhone: haven.phone,
    employerAddress: haven.address,
    studentName: an.fullName,
    studentId: an.studentId,
    studentUniversity: an.university,
    studentPhone: an.phone,
    position: jobDrafts[0].title,
    workplace: haven.address,
    wage: 24000,
    shiftText: 'Ca chiều 13:00 - 17:00',
    hoursPerWeek: 8,
    startDate: inDays(7),
    payCycle: 'monthly',
    place: 'Đà Nẵng',
    createdAt: ago(6),
  };

  const employerList = [haven, ...employers, ...imageEmployers];
  const profileIds = [an.id, ...peerProfiles.map((p) => p.id), ...employerList.map((e) => e.id)];
  const wallets = Object.fromEntries(profileIds.map((id) => [id, 500000]));
  promotions.forEach((p) => {
    wallets[p.ownerId] -= p.price;
  });
  const settings = Object.fromEntries(
    Object.entries(interests).map(([id, jobInterests]) => [`acc-${id}`, { ...DEFAULT_SETTINGS, jobInterests }]),
  );

  // Sao chép sâu bằng JSON để chạy được cả trên trình duyệt cũ chưa có structuredClone.
  const seed: Database = {
    version: 5,
    accounts: [
      ...[an, ...peerProfiles].map((p) => account(p.id, studentEmails[p.id], 'student')),
      ...employerList.map((e) => account(e.id, employerEmails[e.id], 'recruiter')),
    ],
    students: [an, ...peerProfiles],
    employers: employerList,
    studentData,
    jobs: [...imageJobs, ...jobDrafts].map((job) => ({ ...job, status: 'open' as const })),
    applications: [highlandsApplication, ...seededApplications],
    agreements: [agreement],
    reviews: reviewDrafts.map((r) => ({ ...r, authorId: authorIds[r.authorName] })),
    blacklist,
    news,
    settings,
    media: seedMedia,
    promotions,
    wallets,
    transactions,
    conversations,
    messages,
    impressions: [],
  };
  return JSON.parse(JSON.stringify(seed)) as Database;
}
