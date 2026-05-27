import { AlertTriangle, BookOpenCheck, CalendarCheck, RotateCcw, TimerReset } from 'lucide-react';
import ProgressBar from '../components/ProgressBar';
import StatCard from '../components/StatCard';
import type { AppData, PageKey } from '../types';
import { isDue, isToday, lastSevenDays } from '../utils/date';

interface DashboardProps {
  data: AppData;
  onNavigate: (page: PageKey) => void;
}

export default function Dashboard({ data, onNavigate }: DashboardProps) {
  const completedLessons = data.lessons.filter((lesson) => lesson.status === '已完成').length;
  const totalLessons = data.lessons.length;
  const progress = Math.round((completedLessons / totalLessons) * 100);
  const todayTasks = data.tasks.filter((task) => !task.completed && isToday(task.dueDate));
  const dueReviews = data.reviewCards.filter((card) => isDue(card.nextReviewDate));
  const unresolvedMistakes = data.mistakes.filter((mistake) => !mistake.solved);
  const currentLesson =
    data.lessons.find((lesson) => lesson.status === '学习中') ?? data.lessons.find((lesson) => lesson.status !== '已完成') ?? data.lessons[0];
  const sevenDays = lastSevenDays();
  const maxMinutes = Math.max(60, ...data.stats.dailyMinutes.map((item) => item.minutes));
  const studyByDate = new Map(data.stats.dailyMinutes.map((item) => [item.date, item.minutes]));

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-gradient-to-r from-control-900 via-control-700 to-[#12656f] p-6 text-white shadow-panel">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div>
            <p className="text-sm font-medium text-control-100">不是开环看书，而是闭环学习：计划、执行、反馈、修正。</p>
            <h2 className="mt-3 text-3xl font-bold">{currentLesson.title}</h2>
            <p className="mt-3 max-w-3xl text-control-50">
              今天不要追求看很多页，重点是能不能闭卷解释：{currentLesson.coreQuestion}
            </p>
            <div className="mt-6 max-w-xl">
              <div className="mb-2 flex justify-between text-sm text-control-100">
                <span>总进度</span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-white/20 bg-white/10 p-4">
            <p className="text-sm font-semibold text-control-50">今天建议做什么</p>
            <ul className="mt-4 space-y-3 text-sm text-white">
              <li>1. 阅读：{currentLesson.textbookMapping}</li>
              <li>2. 回答 3 个 AI 自测问题，区分“看懂”和“会用”。</li>
              <li>3. 复习今日到期卡片 {dueReviews.length} 张，先回忆再看答案。</li>
              <li>4. 做题后记录错因，错题不是失败，是反馈信号。</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard title="课程进度" value={`${completedLessons}/${totalLessons}`} hint="已完成课程 / 总课程" icon={BookOpenCheck} />
        <StatCard title="今日任务" value={todayTasks.length} hint="需要执行的小任务" icon={CalendarCheck} tone="green" />
        <StatCard title="今日复习" value={dueReviews.length} hint="到期主动回忆卡片" icon={RotateCcw} tone="amber" />
        <StatCard title="未解决错题" value={unresolvedMistakes.length} hint="等待复盘的反馈信号" icon={AlertTriangle} tone="red" />
        <StatCard title="今日学习" value={`${studyByDate.get(sevenDays[6]) ?? 0} 分`} hint="最近一次记录" icon={TimerReset} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">最近 7 天学习时长</h2>
              <p className="mt-1 text-sm text-slate-500">稳定比爆发更重要。每天给控制系统一点真实输入。</p>
            </div>
          </div>
          <div className="mt-6 flex h-56 items-end gap-3">
            {sevenDays.map((date) => {
              const minutes = studyByDate.get(date) ?? 0;
              const height = Math.max(6, (minutes / maxMinutes) * 100);
              return (
                <div className="flex flex-1 flex-col items-center gap-2" key={date}>
                  <div className="flex h-40 w-full items-end rounded bg-slate-50 px-2">
                    <div className="w-full rounded-t bg-control-500" style={{ height: `${height}%` }} title={`${minutes} 分钟`} />
                  </div>
                  <span className="text-xs text-slate-500">{date.slice(5)}</span>
                  <span className="text-xs font-medium text-slate-700">{minutes}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="text-xl font-semibold text-slate-950">闭环学习链路</h2>
          <p className="mt-1 text-sm text-slate-500">今日学习 → 自测 → 错题 → 复习 → 仿真 → 总结。</p>
          <div className="mt-5 space-y-3">
            {[
              ['今日学习', '阅读教材并写出本讲核心问题', 'dailyTasks'],
              ['AI 自测', '让 AI 追问你的理解漏洞', 'aiCoach'],
              ['错题反馈', '把错误归因到具体薄弱环节', 'mistakes'],
              ['间隔复习', '先回忆，再看答案，再安排下次', 'review'],
              ['仿真实验', '用曲线观察公式背后的系统行为', 'simulation'],
              ['学习札记', '用自己的话形成复试表达材料', 'notes'],
            ].map(([title, desc, page], index) => (
              <button
                className="focus-ring flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left hover:border-control-300 hover:bg-control-50"
                key={title}
                type="button"
                onClick={() => onNavigate(page as PageKey)}
              >
                <span>
                  <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-control-600 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="font-semibold text-slate-900">{title}</span>
                  <span className="ml-3 text-sm text-slate-500">{desc}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="card p-5">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">当前学习阶段</h2>
            <p className="mt-2 text-sm text-slate-600">{currentLesson.stage} · {currentLesson.textbookMapping}</p>
            <div className="mt-5">
              <ProgressBar value={progress} />
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">学习提醒</p>
            <p className="mt-2 text-lg font-medium text-slate-950">
              你不是在背公式，而是在学习如何让系统在扰动中接近目标。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
