import { Plus, Sparkles } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import Modal from '../components/Modal';
import TaskCard from '../components/TaskCard';
import { taskTypes } from '../data/defaultData';
import type { AppData, StudyTask, TaskType } from '../types';
import { addDays, isPast, isToday, nowISO, todayISO } from '../utils/date';
import { createId } from '../utils/id';

interface DailyTasksProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

type TaskFormState = Omit<StudyTask, 'id' | 'createdAt'>;

function emptyForm(firstLessonId: string): TaskFormState {
  return {
    title: '',
    type: '阅读教材',
    lessonId: firstLessonId,
    estimatedMinutes: 30,
    dueDate: todayISO(),
    completed: false,
    description: '',
  };
}

export default function DailyTasks({ data, setData }: DailyTasksProps) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TaskFormState>(() => emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
  const lessonMap = useMemo(() => new Map(data.lessons.map((lesson) => [lesson.id, lesson])), [data.lessons]);

  const todayTasks = data.tasks.filter((task) => !task.completed && isToday(task.dueDate));
  const overdueTasks = data.tasks.filter((task) => !task.completed && isPast(task.dueDate));
  const completedTasks = data.tasks.filter((task) => task.completed);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
    setOpen(true);
  }

  function openEdit(task: StudyTask) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      type: task.type,
      lessonId: task.lessonId,
      estimatedMinutes: task.estimatedMinutes,
      dueDate: task.dueDate,
      completed: task.completed,
      description: task.description,
    });
    setOpen(true);
  }

  function saveTask() {
    if (!form.title.trim()) return;
    setData((current) => {
      if (editingId) {
        return {
          ...current,
          tasks: current.tasks.map((task) => (task.id === editingId ? { ...task, ...form } : task)),
        };
      }
      const nextTask: StudyTask = {
        ...form,
        id: createId('task'),
        createdAt: nowISO(),
      };
      return { ...current, tasks: [nextTask, ...current.tasks] };
    });
    setOpen(false);
  }

  function deleteTask(taskId: string) {
    setData((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== taskId) }));
  }

  function toggleTask(task: StudyTask) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((item) => (item.id === task.id ? { ...item, completed: !item.completed } : item)),
    }));
  }

  function generateSuggestedTasks() {
    const currentLesson =
      data.lessons.find((lesson) => lesson.status === '学习中') ?? data.lessons.find((lesson) => lesson.status !== '已完成') ?? data.lessons[0];
    const dueReviews = data.reviewCards.filter((card) => card.nextReviewDate <= todayISO()).length;
    const suggestions: StudyTask[] = [
      {
        id: createId('task'),
        title: `阅读当前课程：${currentLesson.title}`,
        type: '阅读教材',
        lessonId: currentLesson.id,
        estimatedMinutes: 35,
        dueDate: todayISO(),
        completed: false,
        description: `对应 ${currentLesson.textbookMapping}。先写下本讲核心问题：${currentLesson.coreQuestion}`,
        createdAt: nowISO(),
      },
      {
        id: createId('task'),
        title: '回答 3 个 AI 自测问题',
        type: 'AI 自测',
        lessonId: currentLesson.id,
        estimatedMinutes: 20,
        dueDate: todayISO(),
        completed: false,
        description: '要求 AI 不直接给答案，每次只追问一个问题，检查你是否会用。',
        createdAt: nowISO(),
      },
      {
        id: createId('task'),
        title: '做 5 道基础题并记录错因',
        type: '做题',
        lessonId: currentLesson.id,
        estimatedMinutes: 45,
        dueDate: todayISO(),
        completed: false,
        description: '优先做习题集对应章节，错题要进入 Mistakes 页面。',
        createdAt: nowISO(),
      },
      {
        id: createId('task'),
        title: '记录 1 个现实控制案例',
        type: '学习札记',
        lessonId: currentLesson.id,
        estimatedMinutes: 15,
        dueDate: todayISO(),
        completed: false,
        description: '从车辆、地铁、电机、空调、电梯或机器人里选一个例子。',
        createdAt: nowISO(),
      },
      {
        id: createId('task'),
        title: `复习到期知识卡片 ${dueReviews} 张`,
        type: '间隔复习',
        lessonId: currentLesson.id,
        estimatedMinutes: Math.max(10, dueReviews * 5),
        dueDate: todayISO(),
        completed: false,
        description: '默认不看答案，先主动回忆，再选择记得/模糊/忘记。',
        createdAt: nowISO(),
      },
    ];
    setData((current) => ({ ...current, tasks: [...suggestions, ...current.tasks] }));
  }

  const sections = [
    { title: '今日任务', tasks: todayTasks, hint: '今天要真实执行的学习输入。' },
    { title: '逾期任务', tasks: overdueTasks, hint: '逾期不是内疚，是系统提醒你重新调度。' },
    { title: '已完成任务', tasks: completedTasks, hint: '完成后记得做反馈，不只打勾。' },
  ];

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-control-700">每日任务</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">把长期自学拆成今天能完成的闭环动作</h2>
            <p className="mt-2 text-sm text-slate-600">今天不要只看懂，要读、问、做、错、复习、总结。</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="focus-ring inline-flex items-center gap-2 rounded-lg border border-control-200 px-4 py-2 text-sm font-medium text-control-700 hover:bg-control-50"
              type="button"
              onClick={generateSuggestedTasks}
            >
              <Sparkles size={16} />
              生成今日建议任务
            </button>
            <button
              className="focus-ring inline-flex items-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white hover:bg-control-700"
              type="button"
              onClick={openCreate}
            >
              <Plus size={16} />
              新建任务
            </button>
          </div>
        </div>
      </section>

      {sections.map((section) => (
        <section className="space-y-3" key={section.title}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">{section.title}</h2>
              <p className="text-sm text-slate-500">{section.hint}</p>
            </div>
            <span className="rounded bg-white px-3 py-1 text-sm text-slate-600 shadow-sm">{section.tasks.length} 项</span>
          </div>
          {section.tasks.length ? (
            <div className="grid gap-3 xl:grid-cols-2">
              {section.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  lesson={lessonMap.get(task.lessonId)}
                  onToggle={toggleTask}
                  onEdit={openEdit}
                  onDelete={deleteTask}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">暂无任务。</div>
          )}
        </section>
      ))}

      <Modal title={editingId ? '编辑任务' : '新建任务'} open={open} onClose={() => setOpen(false)}>
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            任务标题
            <input
              className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="例如：阅读传递函数并写 3 个问题"
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              任务类型
              <select
                className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value as TaskType })}
              >
                {taskTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              关联课程
              <select
                className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
                value={form.lessonId}
                onChange={(event) => setForm({ ...form, lessonId: event.target.value })}
              >
                {data.lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              预计时长（分钟）
              <input
                className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
                type="number"
                min={5}
                value={form.estimatedMinutes}
                onChange={(event) => setForm({ ...form, estimatedMinutes: Number(event.target.value) })}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              截止日期
              <input
                className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value || addDays(todayISO(), 0) })}
              />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            任务说明
            <textarea
              className="focus-ring min-h-28 rounded-lg border border-slate-200 px-3 py-2"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="写清楚读什么、做什么、如何检查理解。"
            />
          </label>
          <div className="flex justify-end gap-3">
            <button className="focus-ring rounded-lg border border-slate-200 px-4 py-2 text-sm" type="button" onClick={() => setOpen(false)}>
              取消
            </button>
            <button className="focus-ring rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white" type="button" onClick={saveTask}>
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
