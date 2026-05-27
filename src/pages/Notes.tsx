import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import Modal from '../components/Modal';
import type { AppData, Note } from '../types';
import { nowISO } from '../utils/date';
import { createId } from '../utils/id';

interface NotesProps {
  data: AppData;
  setData: Dispatch<SetStateAction<AppData>>;
}

const noteTemplate = `今天学了什么？

这一讲解决什么现实问题？

最核心的概念是什么？

最核心的公式或判据是什么？

我容易错在哪里？

它在车辆、轨道交通、机器人、温控、电机控制中对应什么例子？

我用一句话怎么理解它？

我还有什么不懂？`;

type NoteForm = Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { tagsText: string };

function emptyForm(lessonId: string): NoteForm {
  return {
    lessonId,
    title: '',
    content: noteTemplate,
    tags: [],
    tagsText: '',
  };
}

export default function Notes({ data, setData }: NotesProps) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NoteForm>(() => emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
  const lessonMap = useMemo(() => new Map(data.lessons.map((lesson) => [lesson.id, lesson])), [data.lessons]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm(data.lessons[0]?.id ?? 'lesson-0'));
    setOpen(true);
  }

  function openEdit(note: Note) {
    setEditingId(note.id);
    setForm({ ...note, tagsText: note.tags.join('，') });
    setOpen(true);
  }

  function saveNote() {
    if (!form.title.trim()) return;
    const tags = form.tagsText
      .split(/[，,]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
    setData((current) => {
      if (editingId) {
        return {
          ...current,
          notes: current.notes.map((note) =>
            note.id === editingId
              ? {
                  ...note,
                  lessonId: form.lessonId,
                  title: form.title,
                  content: form.content,
                  tags,
                  updatedAt: nowISO(),
                }
              : note,
          ),
        };
      }
      const nextNote: Note = {
        id: createId('note'),
        lessonId: form.lessonId,
        title: form.title,
        content: form.content,
        tags,
        createdAt: nowISO(),
        updatedAt: nowISO(),
      };
      return { ...current, notes: [nextNote, ...current.notes] };
    });
    setOpen(false);
  }

  function deleteNote(id: string) {
    setData((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== id) }));
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-control-700">学习札记</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">把“看过”变成“我能讲出来”</h2>
            <p className="mt-2 text-sm text-slate-600">札记不是抄书，是用自己的话解释这一讲解决了什么控制问题。</p>
          </div>
          <button className="focus-ring inline-flex items-center gap-2 rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white" type="button" onClick={openCreate}>
            <Plus size={16} />
            新建笔记
          </button>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {data.notes.map((note) => (
          <article className="card p-5" key={note.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded bg-control-50 px-2 py-1 text-xs text-control-700">{lessonMap.get(note.lessonId)?.title ?? '未关联课程'}</span>
                <h3 className="mt-3 text-lg font-semibold text-slate-950">{note.title}</h3>
              </div>
              <div className="flex gap-1">
                <button className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100" type="button" onClick={() => openEdit(note)} title="编辑">
                  <Pencil size={16} />
                </button>
                <button className="focus-ring rounded-lg p-2 text-red-500 hover:bg-red-50" type="button" onClick={() => deleteNote(note.id)} title="删除">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {note.tags.map((tag) => (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-4 line-clamp-[10] whitespace-pre-wrap text-sm leading-6 text-slate-700">{note.content}</p>
          </article>
        ))}
      </div>

      <Modal title={editingId ? '编辑笔记' : '新建笔记'} open={open} onClose={() => setOpen(false)}>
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
            标题
            <input className="focus-ring rounded-lg border border-slate-200 px-3 py-2" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            标签（用逗号分隔）
            <input className="focus-ring rounded-lg border border-slate-200 px-3 py-2" value={form.tagsText} onChange={(event) => setForm({ ...form, tagsText: event.target.value })} placeholder="反馈，稳定性，车辆控制" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            内容
            <textarea className="focus-ring min-h-[420px] rounded-lg border border-slate-200 px-3 py-2 leading-6" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} />
          </label>
          <div className="flex justify-end gap-3">
            <button className="focus-ring rounded-lg border border-slate-200 px-4 py-2 text-sm" type="button" onClick={() => setOpen(false)}>
              取消
            </button>
            <button className="focus-ring rounded-lg bg-control-600 px-4 py-2 text-sm font-medium text-white" type="button" onClick={saveNote}>
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
