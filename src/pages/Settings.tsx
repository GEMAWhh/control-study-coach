import { Download, FileUp, RotateCcw } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useRef, useState } from 'react';
import type { AppData } from '../types';
import { defaultData } from '../data/defaultData';
import { exportData, importData } from '../utils/storage';

interface SettingsProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

export default function Settings({ data, setData }: SettingsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function handleExport() {
    const blob = new Blob([exportData(data)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `control-study-coach-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importData(String(reader.result ?? ''));
      if (result.ok && result.data) {
        setData(result.data);
      }
      setMessage(result.message);
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleReset() {
    const confirmed = window.confirm('确认重置所有本地学习数据？此操作会恢复默认示例数据。');
    if (!confirmed) return;
    setData(defaultData);
    setMessage('已重置为默认数据。');
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <p className="text-sm font-semibold text-control-700">设置与数据</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">所有学习数据只保存在本机 localStorage</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          第一版不登录、不联网、不云同步。你可以随时导出 JSON 备份，也可以导入旧数据继续学习。
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <button
          className="focus-ring card flex items-center gap-4 p-5 text-left hover:border-control-300"
          type="button"
          onClick={handleExport}
        >
          <span className="rounded-lg bg-control-50 p-3 text-control-700">
            <Download size={22} />
          </span>
          <span>
            <span className="block font-semibold text-slate-950">导出学习数据</span>
            <span className="mt-1 block text-sm text-slate-500">保存 lessons、tasks、错题、复习卡片、笔记和实验记录。</span>
          </span>
        </button>
        <button
          className="focus-ring card flex items-center gap-4 p-5 text-left hover:border-control-300"
          type="button"
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
            <FileUp size={22} />
          </span>
          <span>
            <span className="block font-semibold text-slate-950">导入 JSON 恢复</span>
            <span className="mt-1 block text-sm text-slate-500">导入前会校验基本结构，避免错误文件覆盖数据。</span>
          </span>
        </button>
        <button
          className="focus-ring card flex items-center gap-4 p-5 text-left hover:border-red-300"
          type="button"
          onClick={handleReset}
        >
          <span className="rounded-lg bg-red-50 p-3 text-red-700">
            <RotateCcw size={22} />
          </span>
          <span>
            <span className="block font-semibold text-slate-950">重置所有数据</span>
            <span className="mt-1 block text-sm text-slate-500">恢复默认示例数据，适合重新开始一轮学习。</span>
          </span>
        </button>
      </div>
      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept="application/json,.json"
        onChange={(event) => handleImport(event.target.files?.[0])}
      />
      {message ? <div className="rounded-lg border border-control-200 bg-control-50 px-4 py-3 text-sm text-control-800">{message}</div> : null}

      <section className="card p-5">
        <h2 className="text-xl font-semibold text-slate-950">当前本地数据概览</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">课程节点</p>
            <p className="mt-2 text-2xl font-semibold">{data.lessons.length}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">任务</p>
            <p className="mt-2 text-2xl font-semibold">{data.tasks.length}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">错题</p>
            <p className="mt-2 text-2xl font-semibold">{data.mistakes.length}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">复习卡片</p>
            <p className="mt-2 text-2xl font-semibold">{data.reviewCards.length}</p>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-xl font-semibold text-slate-950">使用建议</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <p className="rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            每天先看 Dashboard：当前课程、今日任务、到期复习和未解决错题就是你的学习反馈信号。
          </p>
          <p className="rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            每周导出一次 JSON 备份。localStorage 适合轻量本地学习，但清浏览器数据可能会清掉记录。
          </p>
        </div>
      </section>
    </div>
  );
}
