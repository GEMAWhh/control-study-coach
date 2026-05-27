import { Save } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import type { AppData, SimulationLog } from '../types';
import { nowISO } from '../utils/date';
import { createId } from '../utils/id';

interface SimulationProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

export default function Simulation({ data, setData }: SimulationProps) {
  const [timeConstant, setTimeConstant] = useState(1.2);
  const lessonMap = useMemo(() => new Map(data.lessons.map((lesson) => [lesson.id, lesson])), [data.lessons]);
  const logMap = useMemo(() => new Map(data.simulationLogs.map((log) => [log.experimentId, log])), [data.simulationLogs]);

  const plotPoints = Array.from({ length: 120 }, (_, index) => {
    const t = (index / 119) * 6;
    const y = 1 - Math.exp(-t / timeConstant);
    const x = 45 + (t / 6) * 500;
    const py = 230 - y * 180;
    return `${x.toFixed(1)},${py.toFixed(1)}`;
  }).join(' ');

  const markerT = 45 + (timeConstant / 6) * 500;

  function updateLog(experimentId: string, patch: Partial<Pick<SimulationLog, 'observations' | 'conclusion'>>) {
    setData((current) => {
      const existing = current.simulationLogs.find((log) => log.experimentId === experimentId);
      if (existing) {
        return {
          ...current,
          simulationLogs: current.simulationLogs.map((log) =>
            log.experimentId === experimentId ? { ...log, ...patch, updatedAt: nowISO() } : log,
          ),
        };
      }
      const nextLog: SimulationLog = {
        id: createId('log'),
        experimentId,
        observations: patch.observations ?? '',
        conclusion: patch.conclusion ?? '',
        updatedAt: nowISO(),
      };
      return { ...current, simulationLogs: [nextLog, ...current.simulationLogs] };
    });
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <p className="text-sm font-semibold text-control-700">仿真实验</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-950">用曲线观察控制概念，而不是只背公式</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          第一版实现一阶系统阶跃响应可视化，其余实验保留清单和记录区。仿真目的不是炫技，是帮你把参数变化和系统行为连起来。
        </p>
      </section>

      <section className="card p-5">
        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">一阶系统阶跃响应</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              模型示意：G(s)=1/(Ts+1)，单位阶跃响应 y(t)=1-e^(-t/T)。拖动 T，观察系统惯性如何改变接近稳态的速度。
            </p>
            <label className="mt-5 grid gap-2 text-sm font-medium text-slate-700">
              时间常数 T：{timeConstant.toFixed(1)}
              <input
                type="range"
                min="0.3"
                max="4.5"
                step="0.1"
                value={timeConstant}
                onChange={(event) => setTimeConstant(Number(event.target.value))}
              />
            </label>
            <div className="mt-4 rounded-lg bg-control-50 p-4 text-sm text-control-900">
              T 越大，系统越慢。大约在 t=T 时达到最终值的 63%，这就是一阶系统最朴素的时间直觉。
            </div>
          </div>
          <div className="overflow-x-auto">
            <svg className="min-w-[620px]" viewBox="0 0 620 280" role="img" aria-label="一阶系统阶跃响应曲线">
              <rect x="0" y="0" width="620" height="280" rx="8" fill="#f8fafc" />
              <line x1="45" y1="230" x2="565" y2="230" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="45" y1="35" x2="45" y2="230" stroke="#94a3b8" strokeWidth="1.5" />
              {[0.25, 0.5, 0.75, 1].map((value) => (
                <g key={value}>
                  <line x1="45" x2="565" y1={230 - value * 180} y2={230 - value * 180} stroke="#e2e8f0" />
                  <text x="16" y={235 - value * 180} fontSize="11" fill="#64748b">{value.toFixed(2)}</text>
                </g>
              ))}
              <polyline points={plotPoints} fill="none" stroke="#1f67cc" strokeWidth="4" strokeLinecap="round" />
              <line x1={markerT} y1="230" x2={markerT} y2="116" stroke="#f59e0b" strokeDasharray="6 6" strokeWidth="2" />
              <text x={markerT + 8} y="126" fontSize="12" fill="#b45309">t=T, y≈0.63</text>
              <text x="285" y="262" fontSize="12" fill="#475569">时间 t</text>
              <text x="8" y="30" fontSize="12" fill="#475569">输出 y</text>
              <text x="470" y="52" fontSize="13" fill="#1f67cc">T={timeConstant.toFixed(1)}</text>
            </svg>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-950">实验清单与记录</h2>
        <div className="grid gap-4 xl:grid-cols-2">
          {data.experiments.map((experiment) => {
            const log = logMap.get(experiment.id);
            return (
              <article className="card p-5" key={experiment.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded bg-control-50 px-2 py-1 text-xs text-control-700">
                      {lessonMap.get(experiment.lessonId)?.title ?? '未关联课程'}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-slate-950">{experiment.title}</h3>
                  </div>
                  <Save className="text-slate-300" size={18} />
                </div>
                <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                  <p><span className="font-semibold text-slate-800">实验目的：</span>{experiment.purpose}</p>
                  <p><span className="font-semibold text-slate-800">观察重点：</span>{experiment.observe}</p>
                  <p><span className="font-semibold text-slate-800">推荐工具：</span>{experiment.tools.join(' / ')}</p>
                </div>
                <label className="mt-4 grid gap-2 text-sm font-medium text-slate-700">
                  我观察到的现象
                  <textarea
                    className="focus-ring min-h-24 rounded-lg border border-slate-200 px-3 py-2"
                    value={log?.observations ?? ''}
                    onChange={(event) => updateLog(experiment.id, { observations: event.target.value })}
                    placeholder="例如：T 增大后，曲线更慢接近稳态。"
                  />
                </label>
                <label className="mt-4 grid gap-2 text-sm font-medium text-slate-700">
                  我对控制概念的理解
                  <textarea
                    className="focus-ring min-h-24 rounded-lg border border-slate-200 px-3 py-2"
                    value={log?.conclusion ?? ''}
                    onChange={(event) => updateLog(experiment.id, { conclusion: event.target.value })}
                    placeholder="把曲线现象翻译成稳定性、快速性、准确性或参数影响。"
                  />
                </label>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
