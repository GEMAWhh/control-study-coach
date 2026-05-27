import { defaultData } from '../data/defaultData';
import type { AppData, ImportResult } from '../types';

const STORAGE_KEY = 'control-study-coach:data:v1';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasArray(value: Record<string, unknown>, key: keyof AppData): boolean {
  return Array.isArray(value[key]);
}

export function validateAppData(value: unknown): value is AppData {
  if (!isObject(value)) return false;
  const requiredArrays: Array<keyof AppData> = [
    'lessons',
    'tasks',
    'mistakes',
    'reviewCards',
    'experiments',
    'simulationLogs',
    'notes',
  ];
  return requiredArrays.every((key) => hasArray(value, key)) && isObject(value.stats);
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData;
    const parsed = JSON.parse(raw) as unknown;
    if (!validateAppData(parsed)) return defaultData;
    return {
      ...defaultData,
      ...parsed,
      stats: {
        ...defaultData.stats,
        ...parsed.stats,
      },
    };
  } catch (error) {
    console.warn('读取 localStorage 失败，已回退默认数据：', error);
    return defaultData;
  }
}

export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('保存 localStorage 失败：', error);
    return false;
  }
}

export function resetData(): AppData {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('重置 localStorage 失败：', error);
  }
  return defaultData;
}

export function exportData(data: AppData): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Control Study Coach',
      version: 1,
      data,
    },
    null,
    2,
  );
}

export function importData(raw: string): ImportResult {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const candidate = isObject(parsed) && 'data' in parsed ? parsed.data : parsed;
    if (!validateAppData(candidate)) {
      return { ok: false, message: 'JSON 结构不符合学习数据格式。' };
    }
    return { ok: true, message: '导入成功。', data: candidate };
  } catch {
    return { ok: false, message: 'JSON 解析失败，请检查文件内容。' };
  }
}
