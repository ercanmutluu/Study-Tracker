import { Link, Route, Routes } from 'react-router';
import TasksPage from './pages/TasksPage.jsx';
import CoursePage from './pages/CoursePage.jsx';

export default function App() {
  return (
    <main>
      <h1><Link to="/">Study Tracker</Link></h1>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="/courses/:id" element={<CoursePage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </main>
  );
}
