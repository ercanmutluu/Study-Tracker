import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { getCourse } from '../api/courses.js';
import TaskBoard from '../components/TaskBoard.jsx';

export default function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getCourse(id).then(setCourse).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!course) return <p>Loading course…</p>;

  return (
    <>
      <h2>{course.code}: {course.name}</h2>
      <TaskBoard key={id} courses={[course]} courseId={id} />
    </>
  );
}
