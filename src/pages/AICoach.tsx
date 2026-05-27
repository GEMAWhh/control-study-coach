import { Bot, ClipboardCopy } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppData } from '../types';

interface AICoachProps {
  data: AppData;
}

type CoachMode =
  | '讲解模式'
  | '苏格拉底追问模式'
  | '批改模式'
  | '出题模式'
  | '现实应用模式'
  | '复试表达模式'
  | '仿真实验指导模式';

const modes: Array<{ key: CoachMode; role: string; desc: string }> = [
  { key: '讲解模式', role: '本科课程助教', desc: '先讲现实问题，再讲抽象定义，再讲数学表达。' },
  { key: '苏格拉底追问模式', role: '苏格拉底式提问老师', desc: '不直接给答案，每次只追问一个问题。' },
  { key: '批改模式', role: '错题分析老师', desc: '批改我的理解，指出概念漏洞和表达问题。' },
  { key: '出题模式', role: '本科课程助教', desc: '生成基础题、理解题、应用题和思考题。' },
  { key: '现实应用模式', role: '现实应用讲解老师', desc: '联系车辆、轨道交通、机器人、电机和温控。' },
  { key: '复试表达模式', role: '复试表达训练官', desc: '训练专业但自然的研究生复试表达。' },
  { key: '仿真实验指导模式', role: '仿真实验指导老师', desc: '指导我观察曲线、记录现象和解释结论。' },
];

function buildPrompt(mode: CoachMode, role: string, lessonTitle: string, lessonContext: string, userInput: string): string {
  const shared = `请你扮演【${role}】。我正在零基础学习自动控制原理中的【${lessonTitle}】。\n\n背景：我本科不是控制类，目标是未来跨考大连理工大学控制科学与工程学硕。我希望真正理解，而不是死记公式。\n\n请严格遵守：\n1. 不要直接灌输大段答案，先问我当前理解。\n2. 每次只追问一个问题，等我回答后再继续。\n3. 发现概念错误要明确指出，并解释为什么错。\n4. 要联系教材知识点：${lessonContext}。\n5. 要联系现实控制系统，如车辆速度控制、地铁牵引制动、站台门、无人驾驶、电机转速、空调温控、电梯速度或机器人姿态。\n6. 要区分“看懂”和“会用”，最后给我一个应用检查题。\n`;

  const input = userInput.trim() ? `\n我的当前理解或题目：\n${userInput.trim()}\n` : '';

  const modeText: Record<CoachMode, string> = {
    讲解模式:
      '任务：请先用一个生活或工程例子说明这个知识点解决的现实矛盾，再抽象成控制系统语言，最后给出必要的数学表达。讲完后问我 5 个检查理解的问题，其中至少 2 个是应用题。',
    苏格拉底追问模式:
      '任务：请不要直接解释完整答案。先问我一个最关键的问题，根据我的回答继续追问。目标是让我自己说清楚这个概念为什么出现、解决什么问题、如何用于真实系统。',
    批改模式:
      '任务：请批改我的理解，指出不严谨、遗漏、错误和可以改进的表述。请给出一个更准确但适合复试口头表达的版本，并指出我下一步该复习教材的哪个位置。',
    出题模式:
      '任务：请围绕当前课程生成 4 类题：基础概念题、理解辨析题、现实应用题、综合思考题。不要立刻给答案，先让我作答；等我回答后再批改并追问。',
    现实应用模式:
      '任务：请把当前知识点分别联系到至少 3 个现实控制系统。每个例子都要说清目标、输出、扰动、误差、反馈和控制量，不要只讲故事。',
    复试表达模式:
      '任务：请训练我用研究生复试口吻解释这个概念。先让我说 60 秒版本，再从专业性、逻辑性、工程直觉和表达自然度四方面评价。',
    仿真实验指导模式:
      '任务：请设计一个最小仿真实验帮助我观察这个知识点。告诉我调哪个参数、看哪条曲线、记录什么现象、如何把现象解释成控制概念。',
  };

  return `${shared}${input}\n${modeText[mode]}`;
}

export default function AICoach({ data }: AICoachProps) {
  const currentLesson = data.lessons.find((lesson) => lesson.status === '学习中') ?? data.lessons[0];
  const [lessonId, setLessonId] = useState(currentLesson.id);
  const [mode, setMode] = useState<CoachMode>('讲解模式');
  const [userInput, setUserInput] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedLesson = data.lessons.find((lesson) => lesson.id === lessonId) ?? currentLesson;
  const selectedMode = modes.find((item) => item.key === mode) ?? modes[0];
  const prompt = useMemo(
    () => buildPrompt(mode, selectedMode.role, selectedLesson.title, selectedLesson.textbookMapping, userInput),
    [mode, selectedMode.role, selectedLesson.title, selectedLesson.textbookMapping, userInput],
  );

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-control-50 p-3 text-control-700">
            <Bot size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-control-700">AI Prompt 模板生成器</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">AI 是助教，不是答案机</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              这里不接入真实 API。你选择课程和模式后，把生成的 Prompt 复制给 ChatGPT、Codex 或其他 AI，让它围绕教材和现实系统追问你。
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <section className="card p-5">
          <div className="space-y-4">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              当前课程
              <select
                className="focus-ring rounded-lg border border-slate-200 px-3 py-2"
                value={lessonId}
                onChange={(event) => setLessonId(event.target.value)}
              >
                {data.lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <p className="text-sm font-medium text-slate-700">模式</p>
              <div className="mt-2 grid gap-2">
                {modes.map((item) => (
                  <button
                    className={`focus-ring rounded-lg border px-3 py-3 text-left text-sm ${
                      item.key === mode ? 'border-control-500 bg-control-50 text-control-900' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                    key={item.key}
                    type="button"
                    onClick={() => setMode(item.key)}
                  >
                    <span className="font-semibold">{item.key}</span>
                    <span className="mt-1 block text-xs text-slate-500">{item.role} · {item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="grid gap-2 text-sm font-medium text-slate-700">
              我的理解、题目或困惑
              <textarea
                className="focus-ring min-h-40 rounded-lg border border-slate-200 px-3 py-2"
                value={userInput}
                onChange={(event) => setUserInput(event.target.value)}
                placeholder="例如：我觉得负反馈就是把输出减掉，但不确定为什么能提高稳定性。"
              />
            </label>
          </div>
        </section>

        <section className="card p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">生成的 Prompt</h2>
              <p className="mt-1 text-sm text-slate-500">已内置“先问理解、一次一问、指出错误、联系教材和现实系统”的要求。</p>
            </div>
            <button
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white hover:bg-control-700"
              type="button"
              onClick={copyPrompt}
            >
              <ClipboardCopy size={16} />
              {copied ? '已复制' : '复制 Prompt'}
            </button>
          </div>
          <textarea className="mt-4 min-h-[560px] w-full rounded-lg border border-slate-200 bg-slate-950 p-4 text-sm leading-6 text-slate-100" readOnly value={prompt} />
        </section>
      </div>
    </div>
  );
}
