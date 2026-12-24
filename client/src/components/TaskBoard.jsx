import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createTask, deleteTask, getTasks, updateTask } from '../api/tasks.js';

const STATUSES = ['todo', 'doing', 'done'];
const LIMIT = 10;

export default function TaskBoard({ courses, courseId }) {
  const [filters, setFilters] = useState({ status: '', course: '', page: 1 });
  const [data, setData] = useState({ items: [], total: 0 });
  const [form, setForm] = useState({ title: '', course: '', dueDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const course = courseId ?? filters.course;

  const load = useCallback(async () => {
    const params = { page: filters.page, limit: LIMIT };
    if (filters.status) params.status = filters.status;
    if (course) params.course = course;
    try {
      const result = await getTasks(params);
      setData(result);
      const lastPage = Math.max(1, Math.ceil(result.total / LIMIT));
      if (filters.page > lastPage) setFilters((old) => ({ ...old, page: lastPage }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.page, filters.status, course]);

  useEffect(() => { load(); }, [load]);

  async function run(action) {
    setError('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    run(async () => {
      await createTask({
        title: form.title,
        course: courseId ?? form.course,
        dueDate: form.dueDate || undefined,
      });
      setForm((old) => ({ ...old, title: '', dueDate: '' }));
    });
  }

  const change = (key) => (e) => setFilters((old) => ({ ...old, [key]: e.target.value, page: 1 }));
  const edit = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));
  const pages = Math.max(1, Math.ceil(data.total / LIMIT));

  return (
    <section>
      <h2>Tasks</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Task title" value={form.title} onChange={edit('title')} required maxLength={120} />
        {!courseId && (
          <select value={form.course} onChange={edit('course')} required>
            <option value="">Choose course</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
          </select>
        )}
        <input type="date" aria-label="Due date" value={form.dueDate} onChange={edit('dueDate')} />
        <button>Add task</button>
      </form>
      <div className="row">
        <select aria-label="Filter by status" value={filters.status} onChange={change('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        {!courseId && (
          <select aria-label="Filter by course" value={filters.course} onChange={change('course')}>
            <option value="">All courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
          </select>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p>Loading tasks…</p> : data.items.length === 0 && <p>No tasks to show.</p>}
      <ul>
        {data.items.map((task) => (
          <li key={task.id}>
            <span>
              {task.title} (<Link to={`/courses/${task.course.id}`}>{task.course.code}</Link>)
              {task.dueDate && `, due ${task.dueDate.slice(0, 10)}`}
            </span>
            <span>
              <select aria-label="Status" value={task.status}
                onChange={(e) => run(() => updateTask(task.id, { status: e.target.value }))}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>{' '}
              <button onClick={() => run(() => deleteTask(task.id))}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
      <div className="row">
        <button disabled={filters.page <= 1} onClick={() => setFilters((o) => ({ ...o, page: o.page - 1 }))}>Previous</button>
        <span>Page {filters.page} of {pages}</span>
        <button disabled={filters.page >= pages} onClick={() => setFilters((o) => ({ ...o, page: o.page + 1 }))}>Next</button>
      </div>
    </section>
  );
}
