import LessonCard from '../components/LessonCard';
import ProgressBar from '../components/ProgressBar';
import type { Dispatch, SetStateAction } from 'react';
import type { AppData, Lesson, PageKey } from '../types';

interface RoadmapProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
  onNavigate: (page: PageKey) => void;
}

const stages = ['入门预备', '经典控制核心', '扩展提高', '考研衔接'] as const;

export default function Roadmap({ data, setData, onNavigate }: RoadmapProps) {
  const completed = data.lessons.filter((lesson) => lesson.status === '已完成').length;
  const progress = Math.round((completed / data.lessons.length) * 100);

  function updateLesson(nextLesson: Lesson) {
    setData((current) => ({
      ...current,
      lessons: current.lessons.map((lesson) => (lesson.id === nextLesson.id ? nextLesson : lesson)),
    }));
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_420px] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-control-700">教材主线学习路线</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">从真实系统到反馈、建模、稳定、校正和考研衔接</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              路线依据韩敏《自动控制原理》主教材 1-8 章、配套习题集结构和大连理工 854 大纲。每讲都先问为什么，再进入数学表达。
            </p>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm text-slate-600">
              <span>已完成 {completed} / {data.lessons.length}</span>
              <span>{progress}%</span>
            </div>
            <ProgressBar value={progress} />
          </div>
        </div>
      </section>

      {stages.map((stage) => {
        const lessons = data.lessons.filter((lesson) => lesson.stage === stage);
        return (
          <section className="space-y-4" key={stage}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-950">{stage}</h2>
              <span className="text-sm text-slate-500">{lessons.length} 讲</span>
            </div>
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} onChange={updateLesson} onNavigate={onNavigate} />
            ))}
          </section>
        );
      })}
    </div>
  );
}
