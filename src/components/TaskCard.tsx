import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Lesson, StudyTask } from '../types';
import { formatDate, isPast } from '../utils/date';

interface TaskCardProps {
  task: StudyTask;
  lesson?: Lesson;
  onToggle: (task: StudyTask) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (taskId: string) => void;
}

export default function TaskCard({ task, lesson, onToggle, onEdit, onDelete }: TaskCardProps) {
  const overdue = !task.completed && isPast(task.dueDate);
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-control-50 px-2 py-1 text-xs text-control-700">{task.type}</span>
            <span className={`rounded px-2 py-1 text-xs ${overdue ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
              {formatDate(task.dueDate)}
            </span>
          </div>
          <h3 className={`mt-3 font-semibold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-950'}`}>{task.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{lesson?.title ?? '未关联课程'} · 预计 {task.estimatedMinutes} 分钟</p>
          <p className="mt-3 text-sm text-slate-600">{task.description}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            className={`focus-ring rounded-lg p-2 ${task.completed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
            type="button"
            onClick={() => onToggle(task)}
            title="完成状态"
          >
            <Check size={16} />
          </button>
          <button className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100" type="button" onClick={() => onEdit(task)} title="编辑">
            <Pencil size={16} />
          </button>
          <button className="focus-ring rounded-lg p-2 text-red-500 hover:bg-red-50" type="button" onClick={() => onDelete(task.id)} title="删除">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
