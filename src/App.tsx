import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { CourseList } from './components/courses/CourseList';
import { ProfessorList } from './components/professors/ProfessorList';
import { StudentGroupList } from './components/student-groups/StudentGroupList';
import { ClassSectionList } from './components/class-sections/ClassSectionList';
import { ScheduleEntryList } from './components/schedule-entries/ScheduleEntryList';
import { WeeklySchedule } from './components/schedule/WeeklySchedule';
import { ScheduleGenerator } from './components/scheduling/ScheduleGenerator';

const Navigation: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Schedule', exact: true },
    { path: '/generate', label: 'Generate Schedule' },
    { path: '/courses', label: 'Courses' },
    { path: '/professors', label: 'Professors' },
    { path: '/student-groups', label: 'Student Groups' },
    { path: '/class-sections', label: 'Class Sections' },
    { path: '/schedule-entries', label: 'Schedule Entries' },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      style={{
        backgroundColor: '#2c3e50',
        padding: '1rem 2rem',
        marginBottom: '2rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem',
        }}
      >
        <h1 style={{ color: 'white', margin: 0, fontSize: '1.5rem' }}>University Course Scheduling</h1>
        <div style={{ display: 'flex', gap: '1rem', marginLeft: 'auto' }}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                color: isActive(item.path, item.exact) ? '#3498db' : 'white',
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                backgroundColor: isActive(item.path, item.exact) ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.path, item.exact)) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.path, item.exact)) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
        <Navigation />
        <Routes>
          <Route path="/" element={<WeeklySchedule />} />
          <Route path="/generate" element={<ScheduleGenerator />} />
          <Route path="/courses" element={<CourseList />} />
          <Route path="/professors" element={<ProfessorList />} />
          <Route path="/student-groups" element={<StudentGroupList />} />
          <Route path="/class-sections" element={<ClassSectionList />} />
          <Route path="/schedule-entries" element={<ScheduleEntryList />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;

