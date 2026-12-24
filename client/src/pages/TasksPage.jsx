import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createCourse, deleteCourse, getCourses } from '../api/courses.js';
import TaskBoard from '../components/TaskBoard.jsx';

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ name: '', code: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCourses()
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      const course = await createCourse(form);
      setCourses((old) => [course, ...old]);
      setForm({ name: '', code: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteCourse(id);
      setCourses((old) => old.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const edit = (key) => (e) => setForm((old) => ({ ...old, [key]: e.target.value }));

  return (
    <>
      <section>
        <h2>Courses</h2>
        <form onSubmit={handleSubmit}>
          <input placeholder="Course name" value={form.name} onChange={edit('name')} required />
          <input placeholder="Code" value={form.code} onChange={edit('code')} required />
          <button>Add course</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {loading && <p>Loading courses…</p>}
        <ul>
          {courses.map((c) => (
            <li key={c.id}>
              <Link to={`/courses/${c.id}`}>{c.code}: {c.name}</Link>
              <button onClick={() => handleDelete(c.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>
      <TaskBoard courses={courses} />
    </>
  );
}
