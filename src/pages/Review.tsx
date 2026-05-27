import { Eye, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import Modal from '../components/Modal';
import type { AppData, ReviewCardItem, ReviewDifficulty, ReviewResult } from '../types';
import { formatDate, isDue, nowISO, todayISO } from '../utils/date';
import { createId } from '../utils/id';
import { nextReviewDate } from '../utils/review';

interface ReviewProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

type ReviewForm = Omit<ReviewCardItem, 'id' | 'reviewCount' | 'lastResult' | 'createdAt'>;
const difficulties: ReviewDifficulty[] = ['简单', '中等', '困难'];
const results: ReviewResult[] = ['记得', '模糊', '忘记'];

function emptyForm(lessonId: string): ReviewForm {
  return {
    lessonId,
    question: '',
    answer: '',
    difficulty: '中等',
    nextReviewDate: todayISO(),
  };
}

export default function Review({ data, setData }: ReviewProps) {
  const [open, setOpen] = useState(false);
  const [shownAnswers, setShownAnswers] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<ReviewForm>(() => emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
  const lessonMap = useMemo(() => new Map(data.lessons.map((lesson) => [lesson.id, lesson])), [data.lessons]);
  const dueCards = data.reviewCards.filter((card) => isDue(card.nextReviewDate));
  const futureCards = data.reviewCards.filter((card) => !isDue(card.nextReviewDate));

  function saveCard() {
    if (!form.question.trim() || !form.answer.trim()) return;
    const card: ReviewCardItem = {
      ...form,
      id: createId('review'),
      reviewCount: 0,
      createdAt: nowISO(),
    };
    setData((current) => ({ ...current, reviewCards: [card, ...current.reviewCards] }));
    setOpen(false);
  }

  function deleteCard(id: string) {
    setData((current) => ({ ...current, reviewCards: current.reviewCards.filter((card) => card.id !== id) }));
  }

  function recordReview(card: ReviewCardItem, result: ReviewResult) {
    const nextCount = card.reviewCount + 1;
    setData((current) => ({
      ...current,
      reviewCards: current.reviewCards.map((item) =>
        item.id === card.id
          ? {
              ...item,
              reviewCount: nextCount,
              lastResult: result,
              nextReviewDate: nextReviewDate(result, card.reviewCount),
            }
          : item,
      ),
    }));
    setShownAnswers((current) => ({ ...current, [card.id]: false }));
  }

  function renderCard(card: ReviewCardItem, due: boolean) {
    const answerShown = Boolean(shownAnswers[card.id]);
    return (
      <article className="card p-5" key={card.id}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <span className="rounded bg-control-50 px-2 py-1 text-xs text-control-700">{lessonMap.get(card.lessonId)?.title ?? '未关联课程'}</span>
              <span className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">难度：{card.difficulty}</span>
              <span className={`rounded px-2 py-1 text-xs ${due ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                下次：{formatDate(card.nextReviewDate)}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-950">{card.question}</h3>
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
              {answerShown ? (
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{card.answer}</p>
              ) : (
                <p className="text-sm text-slate-500">先主动回忆，不要急着看答案。闭卷讲出来，才是真的会。</p>
              )}
            </div>
            <p className="mt-3 text-sm text-slate-500">
              已复习 {card.reviewCount} 次{card.lastResult ? ` · 最近一次：${card.lastResult}` : ''}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              className="focus-ring inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              type="button"
              onClick={() => setShownAnswers((current) => ({ ...current, [card.id]: !answerShown }))}
            >
              <Eye size={16} />
              {answerShown ? '隐藏答案' : '显示答案'}
            </button>
            <button className="focus-ring rounded-lg border border-red-100 p-2 text-red-500 hover:bg-red-50" type="button" onClick={() => deleteCard(card.id)} title="删除">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
        {answerShown ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {results.map((result) => (
              <button
                className={`focus-ring rounded-lg px-4 py-2 text-sm font-medium ${
                  result === '记得'
                    ? 'bg-emerald-100 text-emerald-800'
                    : result === '模糊'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-800'
                }`}
                key={result}
                type="button"
                onClick={() => recordReview(card, result)}
              >
                {result}
              </button>
            ))}
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-control-700">主动回忆与间隔复习</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">答案默认隐藏，先让大脑输出</h2>
            <p className="mt-2 text-sm text-slate-600">记得：1、3、7、14、30 天逐步拉长；模糊：3 天后；忘记：明天。</p>
          </div>
          <button
            className="focus-ring inline-flex items-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white hover:bg-control-700"
            type="button"
            onClick={() => {
              setForm(emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
              setOpen(true);
            }}
          >
            <Plus size={16} />
            新建知识卡片
          </button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card p-5">
          <p className="text-sm text-slate-500">今日到期</p>
          <p className="mt-2 text-3xl font-semibold text-amber-600">{dueCards.length}</p>
        </section>
        <section className="card p-5">
          <p className="text-sm text-slate-500">卡片总数</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{data.reviewCards.length}</p>
        </section>
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-control-50 p-3 text-control-700">
              <RotateCcw size={22} />
            </div>
            <p className="text-sm text-slate-600">先理解为什么，再记住怎么做。</p>
          </div>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-950">今日到期复习</h2>
        {dueCards.length ? <div className="space-y-3">{dueCards.map((card) => renderCard(card, true))}</div> : <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">今天没有到期卡片。</div>}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-950">未来复习</h2>
        {futureCards.length ? <div className="grid gap-3 xl:grid-cols-2">{futureCards.map((card) => renderCard(card, false))}</div> : <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">暂无未来卡片。</div>}
      </section>

      <Modal title="新建知识卡片" open={open} onClose={() => setOpen(false)}>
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
            问题
            <textarea className="focus-ring min-h-24 rounded-lg border border-slate-200 px-3 py-2" value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            答案
            <textarea className="focus-ring min-h-32 rounded-lg border border-slate-200 px-3 py-2" value={form.answer} onChange={(event) => setForm({ ...form, answer: event.target.value })} />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              难度
              <select className="focus-ring rounded-lg border border-slate-200 px-3 py-2" value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value as ReviewDifficulty })}>
                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              下次复习日期
              <input className="focus-ring rounded-lg border border-slate-200 px-3 py-2" type="date" value={form.nextReviewDate} onChange={(event) => setForm({ ...form, nextReviewDate: event.target.value || todayISO() })} />
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button className="focus-ring rounded-lg border border-slate-200 px-4 py-2 text-sm" type="button" onClick={() => setOpen(false)}>
              取消
            </button>
            <button className="focus-ring rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white" type="button" onClick={saveCard}>
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
