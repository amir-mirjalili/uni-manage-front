import React from 'react';
import { Course } from '../../types';
import { Modal } from '../shared/Modal';
import { Button } from '../shared/Button';

interface CourseDetailProps {
  course: Course;
  onClose: () => void;
}

export const CourseDetail: React.FC<CourseDetailProps> = ({ course, onClose }) => {
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${course.code} - ${course.title}`}
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div style={{ lineHeight: '1.8' }}>
        <p><strong>Code:</strong> {course.code}</p>
        <p><strong>Title:</strong> {course.title}</p>
        <p><strong>Units:</strong> {course.units}</p>
        <p><strong>Theory Hours:</strong> {course.theoryHours}</p>
        <p><strong>Practical Hours:</strong> {course.practicalHours}</p>
        <p><strong>Course Type:</strong> {course.courseType}</p>

        {course.prerequisites.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <strong>Prerequisites:</strong>
            <ul>
              {course.prerequisites.map((prereq) => (
                <li key={prereq.id}>
                  {prereq.code} - {prereq.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {course.coRequisites.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <strong>Co-requisites:</strong>
            <ul>
              {course.coRequisites.map((coreq) => (
                <li key={coreq.id}>
                  {coreq.code} - {coreq.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
};

