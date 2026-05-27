import { Bot, NotebookPen } from 'lucide-react';
import type { Lesson, LessonStatus, MasteryLevel, PageKey } from '../types';

interface LessonCardProps {
  lesson: Lesson;
  onChange: (lesson: Lesson) => void;
  onNavigate: (page: PageKey) => void;
}

const statuses: LessonStatus[] = ['未开始', '学习中', '已完成', '需要复习'];
const masteryLevels: MasteryLevel[] = [1, 2, 3, 4, 5];

export default function LessonCard({ lesson, onChange, onNavigate }: LessonCardProps) {
  return (
    <article className="card p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-control-50 px-2 py-1 text-xs font-medium text-control-700">{lesson.stage}</span>
            <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">{lesson.sourceType}</span>
          </div>
          <h3 className="mt-3 text-xl font-semibold text-slate-950">{lesson.title}</h3>
          <p className="mt-2 text-sm text-slate-500">{lesson.textbookMapping}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row xl:flex-col">
          <select
            className="focus-ring rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            value={lesson.status}
            onChange={(event) => onChange({ ...lesson, status: event.target.value as LessonStatus })}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1">
            {masteryLevels.map((level) => (
              <button
                className={`focus-ring rounded px-1 text-lg ${level <= lesson.mastery ? 'text-amber-500' : 'text-slate-300'}`}
                key={level}
                type="button"
                title={`掌握度 ${level}`}
                onClick={() => onChange({ ...lesson, mastery: level })}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-500">本讲核心问题</p>
          <p className="mt-2 text-sm text-slate-800">{lesson.coreQuestion}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-500">不学会的困难</p>
          <p className="mt-2 text-sm text-slate-800">{lesson.difficultyIfSkipped}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-500">现实矛盾</p>
          <p className="mt-2 text-sm text-slate-800">{lesson.realConflict}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">关键词</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {lesson.keywords.map((keyword) => (
              <span className="rounded-full bg-control-50 px-3 py-1 text-xs text-control-800" key={keyword}>
                {keyword}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">现实应用</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {lesson.applications.map((item) => (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-800" key={item}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">建议任务</p>
          <ul className="mt-2 space-y-2 text-sm text-slate-600">
            {lesson.suggestedTasks.map((task) => (
              <li key={task}>· {task}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">AI 自测问题</p>
          <ul className="mt-2 space-y-2 text-sm text-slate-600">
            {lesson.aiQuestions.map((question) => (
              <li key={question}>· {question}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          className="focus-ring inline-flex items-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white hover:bg-control-700"
          type="button"
          onClick={() => onNavigate('aiCoach')}
        >
          <Bot size={16} />
          本讲 AI 提问
        </button>
        <button
          className="focus-ring inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          type="button"
          onClick={() => onNavigate('notes')}
        >
          <NotebookPen size={16} />
          本讲笔记
        </button>
      </div>
    </article>
  );
}
