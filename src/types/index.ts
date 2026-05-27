export type PageKey =
  | 'dashboard'
  | 'roadmap'
  | 'dailyTasks'
  | 'aiCoach'
  | 'mistakes'
  | 'review'
  | 'simulation'
  | 'notes'
  | 'settings';

export type LessonStage = '入门预备' | '经典控制核心' | '扩展提高' | '考研衔接';
export type LessonStatus = '未开始' | '学习中' | '已完成' | '需要复习';
export type MasteryLevel = 1 | 2 | 3 | 4 | 5;

export interface Lesson {
  id: string;
  order: number;
  title: string;
  stage: LessonStage;
  status: LessonStatus;
  mastery: MasteryLevel;
  textbookMapping: string;
  sourceType: '教材主线' | '学习方法设计' | '控制常识补充' | '考研大纲衔接';
  coreQuestion: string;
  difficultyIfSkipped: string;
  realConflict: string;
  keywords: string[];
  applications: string[];
  suggestedTasks: string[];
  aiQuestions: string[];
}

export type TaskType =
  | '阅读教材'
  | '做题'
  | 'AI 自测'
  | '仿真实验'
  | '错题复盘'
  | '间隔复习'
  | '学习札记';

export interface StudyTask {
  id: string;
  title: string;
  type: TaskType;
  lessonId: string;
  estimatedMinutes: number;
  dueDate: string;
  completed: boolean;
  description: string;
  createdAt: string;
}

export type MistakeReason =
  | '概念不清'
  | '公式记错'
  | '数学计算错误'
  | '建模方向错误'
  | '题目条件看漏'
  | '物理意义不懂'
  | '不会画图'
  | '不会判断稳定性'
  | '不会方框图化简'
  | '不会看极点零点'
  | '不会分析时域指标'
  | '不会分析频域指标'
  | '不会把现实系统抽象成控制模型';

export interface Mistake {
  id: string;
  lessonId: string;
  question: string;
  myAnswer: string;
  correctThinking: string;
  reason: MistakeReason;
  solved: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReviewDifficulty = '简单' | '中等' | '困难';
export type ReviewResult = '记得' | '模糊' | '忘记';

export interface ReviewCardItem {
  id: string;
  lessonId: string;
  question: string;
  answer: string;
  difficulty: ReviewDifficulty;
  nextReviewDate: string;
  reviewCount: number;
  lastResult?: ReviewResult;
  createdAt: string;
}

export interface SimulationExperiment {
  id: string;
  title: string;
  lessonId: string;
  purpose: string;
  observe: string;
  tools: string[];
}

export interface SimulationLog {
  id: string;
  experimentId: string;
  observations: string;
  conclusion: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  lessonId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyStudyMinute {
  date: string;
  minutes: number;
}

export interface StudyStats {
  dailyMinutes: DailyStudyMinute[];
}

export interface AppData {
  lessons: Lesson[];
  tasks: StudyTask[];
  mistakes: Mistake[];
  reviewCards: ReviewCardItem[];
  experiments: SimulationExperiment[];
  simulationLogs: SimulationLog[];
  notes: Note[];
  stats: StudyStats;
}

export interface ImportResult {
  ok: boolean;
  message: string;
  data?: AppData;
}
