import type { JobCategory } from '../types';

export const CATEGORY_LABELS: Record<JobCategory, string> = {
  fnb: 'Ăn uống và cà phê',
  retail: 'Bán lẻ',
  leisure: 'Giải trí và lưu trú',
  office: 'Văn phòng',
  tutoring: 'Gia sư',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as JobCategory[];

export const isCategory = (value: unknown): value is JobCategory => CATEGORIES.includes(value as JobCategory);
