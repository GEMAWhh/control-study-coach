import { AlertTriangle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import Modal from '../components/Modal';
import { mistakeReasons } from '../data/defaultData';
import type { AppData, Mistake, MistakeReason } from '../types';
import { nowISO } from '../utils/date';
import { createId } from '../utils/id';

interface MistakesProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

type MistakeForm = Omit<Mistake, 'id' | 'createdAt' | 'updatedAt'>;

function emptyForm(lessonId: string): MistakeForm {
  return {
    lessonId,
    question: '',
    myAnswer: '',
    correctThinking: '',
    reason: '概念不清',
    solved: false,
  };
}

export default function Mistakes({ data, setData }: MistakesProps) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MistakeForm>(() => emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
  const lessonMap = useMemo(() => new Map(data.lessons.map((lesson) => [lesson.id, lesson])), [data.lessons]);
  const reasonCount = useMemo(() => {
    const counts = new Map<MistakeReason, number>();
    mistakeReasons.forEach((reason) => counts.set(reason, 0));
    data.mistakes.forEach((mistake) => counts.set(mistake.reason, (counts.get(mistake.reason) ?? 0) + 1));
    return counts;
  }, [data.mistakes]);
  const unresolved = data.mistakes.filter((mistake) => !mistake.solved);
  const weakLessons = Array.from(
    data.mistakes.reduce((map, mistake) => {
      map.set(mistake.lessonId, (map.get(mistake.lessonId) ?? 0) + 1);
      return map;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
    setOpen(true);
  }

  function openEdit(mistake: Mistake) {
    setEditingId(mistake.id);
    setForm({
      lessonId: mistake.lessonId,
      question: mistake.question,
      myAnswer: mistake.myAnswer,
      correctThinking: mistake.correctThinking,
      reason: mistake.reason,
      solved: mistake.solved,
    });
    setOpen(true);
  }

  function saveMistake() {
    if (!form.question.trim()) return;
    setData((current) => {
      if (editingId) {
        return {
          ...current,
          mistakes: current.mistakes.map((mistake) => (mistake.id === editingId ? { ...mistake, ...form, updatedAt: nowISO() } : mistake)),
        };
      }
      const nextMistake: Mistake = {
        ...form,
        id: createId('mistake'),
        createdAt: nowISO(),
        updatedAt: nowISO(),
      };
      return { ...current, mistakes: [nextMistake, ...current.mistakes] };
    });
    setOpen(false);
  }

  function deleteMistake(id: string) {
    setData((current) => ({ ...current, mistakes: current.mistakes.filter((mistake) => mistake.id !== id) }));
  }

  function toggleSolved(mistake: Mistake) {
    setData((current) => ({
      ...current,
      mistakes: current.mistakes.map((item) => (item.id === mistake.id ? { ...item, solved: !item.solved, updatedAt: nowISO() } : item)),
    }));
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-control-700">错题与错因分析</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">错题不是失败，是反馈信号</h2>
            <p className="mt-2 text-sm text-slate-600">记录题目只是开始，真正重要的是看见自己在哪种思维动作上失误。</p>
          </div>
          <button
            className="focus-ring inline-flex items-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white hover:bg-control-700"
            type="button"
            onClick={openCreate}
          >
            <Plus size={16} />
            新增错题
          </button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card p-5">
          <p className="text-sm text-slate-500">总错题数</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{data.mistakes.length}</p>
        </section>
        <section className="card p-5">
          <p className="text-sm text-slate-500">未解决错题</p>
          <p className="mt-2 text-3xl font-semibold text-red-600">{unresolved.length}</p>
        </section>
        <section className="card p-5">
          <p className="text-sm text-slate-500">最高频错因</p>
          <p className="mt-2 text-xl font-semibold text-slate-950">
            {Array.from(reasonCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '暂无'}
          </p>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="card p-5">
          <h2 className="text-xl font-semibold text-slate-950">错因统计</h2>
          <div className="mt-4 space-y-3">
            {mistakeReasons.map((reason) => {
              const count = reasonCount.get(reason) ?? 0;
              const width = data.mistakes.length ? Math.max(4, (count / data.mistakes.length) * 100) : 0;
              return (
                <div key={reason}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-slate-700">{reason}</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-control-500" style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="text-xl font-semibold text-slate-950">高频薄弱知识点</h2>
          <div className="mt-4 space-y-3">
            {weakLessons.length ? (
              weakLessons.slice(0, 6).map(([lessonId, count]) => (
                <div className="rounded-lg bg-slate-50 p-3" key={lessonId}>
                  <p className="font-medium text-slate-900">{lessonMap.get(lessonId)?.title ?? lessonId}</p>
                  <p className="mt-1 text-sm text-slate-500">错题 {count} 道 · 建议回到对应教材章节重做基础题。</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">暂无薄弱点统计。</p>
            )}
          </div>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-950">最近错题</h2>
        <div className="grid gap-3">
          {data.mistakes.map((mistake) => (
            <article className="card p-5" key={mistake.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded bg-red-50 px-2 py-1 text-xs text-red-700">{mistake.reason}</span>
                    <span className="rounded bg-control-50 px-2 py-1 text-xs text-control-700">{lessonMap.get(mistake.lessonId)?.title ?? '未关联课程'}</span>
                    <span className={`rounded px-2 py-1 text-xs ${mistake.solved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {mistake.solved ? '已解决' : '未解决'}
                    </span>
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-950">{mistake.question}</h3>
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">我的错误答案</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{mistake.myAnswer}</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-3">
                      <p className="text-xs font-semibold text-emerald-700">正确思路</p>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{mistake.correctThinking}</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button className="focus-ring rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" type="button" onClick={() => toggleSolved(mistake)} title="解决状态">
                    <CheckCircle2 size={17} />
                  </button>
                  <button className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100" type="button" onClick={() => openEdit(mistake)} title="编辑">
                    <Pencil size={17} />
                  </button>
                  <button className="focus-ring rounded-lg p-2 text-red-500 hover:bg-red-50" type="button" onClick={() => deleteMistake(mistake.id)} title="删除">
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Modal title={editingId ? '编辑错题' : '新增错题'} open={open} onClose={() => setOpen(false)}>
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            关联课程
            <select className="focus-ring rounded-lg border border-slate-200 px-3 py-2" value={form.lessonId} onChange={(event) => setForm({ ...form, lessonId: event.target.value })}>
              {data.lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            题目内容
            <textarea className="focus-ring min-h-24 rounded-lg border border-slate-200 px-3 py-2" value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} />
          </label>
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              我的错误答案
              <textarea className="focus-ring min-h-32 rounded-lg border border-slate-200 px-3 py-2" value={form.myAnswer} onChange={(event) => setForm({ ...form, myAnswer: event.target.value })} />
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              正确思路
              <textarea className="focus-ring min-h-32 rounded-lg border border-slate-200 px-3 py-2" value={form.correctThinking} onChange={(event) => setForm({ ...form, correctThinking: event.target.value })} />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              错因分类
              <select className="focus-ring rounded-lg border border-slate-200 px-3 py-2" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value as MistakeReason })}>
                {mistakeReasons.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 pt-7 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={form.solved} onChange={(event) => setForm({ ...form, solved: event.target.checked })} />
              已解决
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button className="focus-ring rounded-lg border border-slate-200 px-4 py-2 text-sm" type="button" onClick={() => setOpen(false)}>
              取消
            </button>
            <button className="focus-ring rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white" type="button" onClick={saveMistake}>
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
