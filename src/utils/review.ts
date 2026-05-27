import { addDays, todayISO } from './date';
import type { ReviewResult } from '../types';

const rememberedIntervals = [1, 3, 7, 14, 30];

export function nextReviewDate(result: ReviewResult, reviewCount: number): string {
  if (result === '忘记') return addDays(todayISO(), 1);
  if (result === '模糊') return addDays(todayISO(), 3);
  const index = Math.min(reviewCount, rememberedIntervals.length - 1);
  return addDays(todayISO(), rememberedIntervals[index]);
}
