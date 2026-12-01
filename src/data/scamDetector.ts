import { normalizePhone } from '../lib/validation';
import type { BlacklistEntry, ScanSensitivity } from '../types';

export type ScanLevel = 'safe' | 'warning' | 'danger';
export type Span = [number, number];

export interface ScanMatch {
  ruleId: string;
  label: string;
  explanation: string;
  weight: number;
  spans: Span[];
}

export interface ScanSegment {
  text: string;
  flagged: boolean;
}

export interface ScanResult {
  score: number;
  level: ScanLevel;
  matches: ScanMatch[];
  segments: ScanSegment[];
}

interface Rule {
  id: string;
  label: string;
  explanation: string;
  weight: number;
  /** Mẫu chạy trên văn bản đã bỏ dấu và viết thường. */
  pattern: RegExp;
  /** Bỏ qua khi cụm từ được phủ định, ví dụ "không đặt cọc". */
  negatable?: boolean;
  accept?: (match: RegExpExecArray) => boolean;
}

/**
 * Bỏ dấu tiếng Việt theo từng ký tự để vị trí trong chuỗi kết quả
 * trùng với vị trí trong chuỗi gốc (dùng cho việc tô sáng).
 */
export function removeDiacritics(input: string): string {
  let output = '';
  for (let i = 0; i < input.length; i += 1) {
    const base = input[i].normalize('NFD').charAt(0).toLowerCase().charAt(0);
    output += base === 'đ' ? 'd' : base;
  }
  return output;
}

const toNumber = (raw: string): number => Number(raw.replace(/[.,]/g, ''));

const RULES: Rule[] = [
  {
    id: 'deposit',
    label: 'Yêu cầu đặt cọc',
    explanation: 'Người tuyển dụng không được yêu cầu bạn đặt cọc hay thế chấp tài sản.',
    weight: 30,
    pattern: /\b(dat\s*coc|tien\s*coc|coc\s*truoc|phi\s*coc|dong\s*coc|coc\s+\d+\s*(k|tr|trieu|nghin|ngan|d|dong)|the\s*chan)\b/g,
    negatable: true,
  },
  {
    id: 'fee',
    label: 'Thu phí trước khi làm',
    explanation: 'Phí hồ sơ, đồng phục, đào tạo hay giữ chỗ là dấu hiệu thường gặp của tin lừa đảo.',
    weight: 25,
    pattern: /\b(thu\s*phi|dong\s*phi|nop\s*phi|phi\s*(dong\s*phuc|ho\s*so|dao\s*tao|giu\s*cho|lam\s*the|the\s*ctv|thanh\s*vien|kich\s*hoat)|tien\s*(dong\s*phuc|ho\s*so))\b/g,
    negatable: true,
  },
  {
    id: 'identity',
    label: 'Giữ giấy tờ tùy thân',
    explanation: 'Giữ bản chính giấy tờ tùy thân, văn bằng là hành vi bị pháp luật lao động cấm.',
    weight: 30,
    pattern: /\b((giu|nop|the\s*chap|cam)\s*(lai\s*)?(cccd|cmnd|can\s*cuoc|giay\s*to\s*(goc|tuy\s*than)|bang\s*goc|the\s*sinh\s*vien)|(cccd|cmnd|can\s*cuoc)\s*(ban\s*)?goc)\b/g,
    negatable: true,
  },
  {
    id: 'topup',
    label: 'Yêu cầu nạp hoặc chuyển tiền',
    explanation: 'Công việc thật trả tiền cho bạn, không yêu cầu bạn nạp tiền hay ứng vốn.',
    weight: 30,
    pattern: /\b(nap\s*(tien|the|von)|chuyen\s*(khoan|tien)\s*(truoc|phi|coc)|ung\s*(tien|von)(\s*truoc)?)\b/g,
    negatable: true,
  },
  {
    id: 'app',
    label: 'Yêu cầu cài ứng dụng',
    explanation: 'Ứng dụng lạ có thể đánh cắp tài khoản ngân hàng hoặc mã xác thực.',
    weight: 20,
    pattern: /\b(cai(\s*dat)?|tai)\s*(ve\s*)?(ung\s*dung|app)\b/g,
    negatable: true,
  },
  {
    id: 'ctv',
    label: 'Cộng tác viên tin nhắn, làm nhiệm vụ',
    explanation: 'Mô hình "CTV tin nhắn", "chốt đơn", "làm nhiệm vụ" thường kết thúc bằng yêu cầu nạp tiền.',
    weight: 20,
    pattern: /\b((ctv|cong\s*tac\s*vien)\s*(tin\s*nhan|online|chot\s*don|nhap\s*lieu|like)|tin\s*nhan\s*kiem\s*tien|(go|nhan|doc)\s*tin\s*nhan\s*(nhan\s*luong|kiem\s*tien)|lam\s*nhiem\s*vu|chot\s*don\s*online)\b/g,
  },
  {
    id: 'easyMoney',
    label: 'Hứa việc nhẹ lương cao',
    explanation: 'Lời hứa thu nhập cao mà không cần kỹ năng, thời gian là mồi nhử phổ biến.',
    weight: 20,
    pattern: /\b(viec\s*nhe(\s*luong\s*cao)?|luong\s*cao\s*viec\s*nhe|thu\s*nhap\s*khung|kiem\s*tien\s*de\s*dang|ngoi\s*nha\s*kiem\s*tien)\b/g,
  },
  {
    id: 'dailyPay',
    label: 'Mức lương ngày bất thường',
    explanation: 'Từ 300.000đ/ngày cho việc phổ thông bán thời gian là cao bất thường.',
    weight: 15,
    pattern: /\b(\d{1,3}(?:[.,]\d{3})+|\d{3,4}\s*(?:k|nghin|ngan)|\d(?:[.,]\d)?\s*(?:tr|trieu))\s*(?:d|dong|vnd)?\s*(?:\/|moi|mot|1)\s*ngay\b/g,
    accept: (match) => {
      const raw = match[1];
      if (/tr|trieu/.test(raw)) return true;
      const value = /k|nghin|ngan/.test(raw) ? toNumber(raw.replace(/\D/g, '')) * 1000 : toNumber(raw);
      return value >= 300_000;
    },
  },
  {
    id: 'monthlyPay',
    label: 'Mức lương tháng bất thường',
    explanation: 'Từ 10 triệu đồng mỗi tháng cho việc phổ thông bán thời gian là cao bất thường.',
    weight: 15,
    pattern: /\b(\d{2,3})\s*(?:tr|trieu)\s*(?:d|dong)?\s*(?:\/|moi|mot|1)\s*thang\b/g,
    accept: (match) => Number(match[1]) >= 10,
  },
  {
    id: 'penalty',
    label: 'Phạt tiền hoặc trừ lương',
    explanation: 'Điều 127 Bộ luật Lao động 2019 cấm phạt tiền, cắt lương thay cho việc xử lý kỷ luật lao động.',
    weight: 15,
    pattern: /\b(phat\s*(tien|luong|\d+\s*(k|nghin|ngan|d|dong|%))|tru\s*(luong|tien\s*cong|\d+\s*(k|nghin|ngan|%))|cat\s*luong)\b/g,
    negatable: true,
  },
  {
    id: 'privateChat',
    label: 'Dụ nhắn tin riêng',
    explanation: 'Giấu thông tin công việc và chỉ trao đổi qua tin nhắn riêng làm bạn khó lưu bằng chứng.',
    weight: 10,
    pattern: /\b(ib|ibox|inbox)(\s*(rieng|em|minh|ngay|de\s*biet(\s*them)?|chi\s*tiet))?\b|\b(nhan\s*)?zalo\s*rieng\b/g,
  },
  {
    id: 'shortLink',
    label: 'Đường dẫn rút gọn',
    explanation: 'Link rút gọn che địa chỉ thật, có thể dẫn đến trang giả mạo.',
    weight: 10,
    pattern: /\b(bit\.ly|tinyurl\.com|t\.ly|cutt\.ly|shorturl\.at|s\.id|rb\.gy)\/[^\s,;]*/g,
  },
];

const NEGATION = /\b(khong|ko|chang|mien|khoi|0d|0\s*d|0\s*dong)\s*((can|phai|yeu\s*cau|thu|dong|nop|giu|bat|bi|mat|co|doi)\s*){0,3}((bat\s*ky|them|khoan|tien|ban\s*goc)\s*){0,2}$/;

const ADDRESS_HINT = /\b(dia\s*chi|duong|phuong|quan\s*(\d|hai\s*chau|thanh\s*khe|son\s*tra)|kiet|so\s*\d+|\d+[a-z]?\s+(le|nguyen|phan|tran|quang|hai|ngo|ly|hung|bach|ong)\b)/;

const PHONE_PATTERN = /(\+84|\b0)(?:[\s.\-]?\d){9}\b/g;

const toLocalPhone = (value: string): string => normalizePhone(value).replace(/^\+84/, '0');

function findSpans(rule: Rule, text: string): Span[] {
  const spans: Span[] = [];
  const pattern = new RegExp(rule.pattern.source, rule.pattern.flags);
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (rule.accept && !rule.accept(match)) continue;
    if (rule.negatable) {
      const clause = text.slice(0, match.index).split(/[.,;:!?\n]/).pop() ?? '';
      if (NEGATION.test(clause)) continue;
    }
    spans.push([match.index, match.index + match[0].length]);
  }
  return spans;
}

function blacklistSpans(text: string, blacklist: BlacklistEntry[]): Span[] {
  const spans: Span[] = [];
  const phones = new Set(blacklist.filter((e) => e.kind === 'phone').map((e) => toLocalPhone(e.value)));

  const phonePattern = new RegExp(PHONE_PATTERN.source, PHONE_PATTERN.flags);
  let match: RegExpExecArray | null;
  while ((match = phonePattern.exec(text)) !== null) {
    if (phones.has(toLocalPhone(match[0]))) spans.push([match.index, match.index + match[0].length]);
  }

  blacklist
    .filter((e) => e.kind !== 'phone')
    .forEach((entry) => {
      const needle = removeDiacritics(entry.value.normalize('NFC').trim());
      if (needle.length < 6) return;
      let index = text.indexOf(needle);
      while (index !== -1) {
        spans.push([index, index + needle.length]);
        index = text.indexOf(needle, index + needle.length);
      }
    });

  return spans;
}

function buildSegments(source: string, spans: Span[]): ScanSegment[] {
  const merged: Span[] = [];
  [...spans]
    .sort((a, b) => a[0] - b[0])
    .forEach(([start, end]) => {
      const last = merged[merged.length - 1];
      if (last && start <= last[1]) last[1] = Math.max(last[1], end);
      else merged.push([start, end]);
    });

  const segments: ScanSegment[] = [];
  let cursor = 0;
  merged.forEach(([start, end]) => {
    if (start > cursor) segments.push({ text: source.slice(cursor, start), flagged: false });
    segments.push({ text: source.slice(start, end), flagged: true });
    cursor = end;
  });
  if (cursor < source.length) segments.push({ text: source.slice(cursor), flagged: false });
  return segments;
}

/** Ngưỡng [cảnh báo, nguy hiểm]. Mức nghiêm ngặt báo sớm hơn. */
export const SCAN_THRESHOLDS: Record<ScanSensitivity, [number, number]> = {
  standard: [20, 60],
  strict: [10, 40],
};

export function levelOf(score: number, sensitivity: ScanSensitivity = 'standard'): ScanLevel {
  const [warning, danger] = SCAN_THRESHOLDS[sensitivity];
  if (score < warning) return 'safe';
  return score <= danger ? 'warning' : 'danger';
}

export function analyzeText(
  input: string,
  blacklist: BlacklistEntry[],
  sensitivity: ScanSensitivity = 'standard',
): ScanResult {
  const source = input.normalize('NFC');
  const text = removeDiacritics(source);

  const matches: ScanMatch[] = [];
  RULES.forEach((rule) => {
    const spans = findSpans(rule, text);
    if (spans.length > 0) {
      matches.push({ ruleId: rule.id, label: rule.label, explanation: rule.explanation, weight: rule.weight, spans });
    }
  });

  const listed = blacklistSpans(text, blacklist);
  if (listed.length > 0) {
    matches.push({
      ruleId: 'blacklist',
      label: 'Trùng danh sách đen cộng đồng',
      explanation: 'Số điện thoại, fanpage hoặc đường dẫn này đã bị người dùng khác báo cáo.',
      weight: 40,
      spans: listed,
    });
  }

  if (source.trim().length > 80 && !ADDRESS_HINT.test(text)) {
    matches.push({
      ruleId: 'noAddress',
      label: 'Không thấy địa chỉ làm việc cụ thể',
      explanation: 'Tin tuyển dụng đáng tin thường ghi rõ số nhà, tên đường hoặc phường.',
      weight: 5,
      spans: [],
    });
  }

  const score = Math.min(100, Math.round(matches.reduce((total, m) => total + m.weight, 0)));

  return {
    score,
    level: levelOf(score, sensitivity),
    matches: matches.sort((a, b) => b.weight - a.weight),
    segments: buildSegments(source, matches.flatMap((m) => m.spans)),
  };
}
