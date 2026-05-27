import {
  AlertTriangle,
  Bot,
  BookOpen,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  Menu,
  NotebookText,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import type { AppData, PageKey } from '../types';

interface LayoutProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  data: AppData;
  children: ReactNode;
}

const navItems = [
  { key: 'dashboard', label: '仪表盘', icon: LayoutDashboard },
  { key: 'roadmap', label: '学习路线', icon: BookOpen },
  { key: 'dailyTasks', label: '每日任务', icon: ClipboardList },
  { key: 'aiCoach', label: 'AI 助教', icon: Bot },
  { key: 'mistakes', label: '错题错因', icon: AlertTriangle },
  { key: 'review', label: '间隔复习', icon: RotateCcw },
  { key: 'simulation', label: '仿真实验', icon: FlaskConical },
  { key: 'notes', label: '学习札记', icon: NotebookText },
  { key: 'settings', label: '设置数据', icon: Settings },
] as const satisfies ReadonlyArray<{ key: PageKey; label: string; icon: typeof LayoutDashboard }>;

export default function Layout({ currentPage, onNavigate, data, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentLesson = useMemo(
    () => data.lessons.find((lesson) => lesson.status === '学习中') ?? data.lessons.find((lesson) => lesson.status !== '已完成'),
    [data.lessons],
  );

  const navigation = (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = currentPage === item.key;
        return (
          <button
            className={`focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
              active ? 'bg-control-600 text-white shadow-sm' : 'text-slate-600 hover:bg-control-50 hover:text-control-800'
            }`}
            key={item.key}
            type="button"
            onClick={() => {
              onNavigate(item.key);
              setMobileOpen(false);
            }}
          >
            <Icon size={18} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f5f8fc]">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-200 bg-white px-5 py-6 lg:block">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-control-600">Control Study Coach</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-950">自动控制原理学习助手</h1>
          <p className="mt-3 rounded-lg bg-control-50 px-3 py-2 text-sm text-control-800">
            当前阶段：{currentLesson?.stage ?? '待开始'}
          </p>
        </div>
        {navigation}
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/92 px-4 py-3 backdrop-blur lg:ml-72 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-control-600">Control Study Coach</p>
            <h1 className="text-lg font-bold text-slate-950 sm:text-xl">自动控制原理学习助手</h1>
            <p className="text-sm text-slate-500">
              当前学习：{currentLesson?.title ?? '准备开始'} · {currentLesson?.textbookMapping ?? '未绑定教材章节'}
            </p>
          </div>
          <button
            className="focus-ring rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            type="button"
            onClick={() => setMobileOpen(true)}
            title="打开导航"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-950/45 lg:hidden">
          <div className="h-full w-80 max-w-[86vw] bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-control-600">导航</p>
                <p className="mt-1 font-semibold text-slate-950">闭环学习面板</p>
              </div>
              <button
                className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                type="button"
                onClick={() => setMobileOpen(false)}
                title="关闭导航"
              >
                <X size={18} />
              </button>
            </div>
            {navigation}
          </div>
        </div>
      ) : null}

      <main className="px-4 py-6 lg:ml-72 lg:px-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
