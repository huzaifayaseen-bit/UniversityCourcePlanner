'use client';

import { useEffect, useMemo, useState } from 'react';

export default function HomePage() {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [schedule, setSchedule] = useState([]);
  const [term, setTerm] = useState('Fall 2026');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const selectedUser = users.find((user) => String(user.id) === selectedUserId);

  const scheduledCourseIds = useMemo(() => {
    return new Set(schedule.map((item) => item.courseId));
  }, [schedule]);

  async function loadInitialData() {
    setLoading(true);
    setMessage('');

    try {
      const [coursesResponse, usersResponse] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/users'),
      ]);

      const coursesData = await coursesResponse.json();
      const usersData = await usersResponse.json();

      setCourses(coursesData);
      setUsers(usersData);

      if (usersData.length > 0) {
        setSelectedUserId(String(usersData[0].id));
      } else {
        setMessage('Create or seed a user before planning a schedule.');
      }
    } catch (err) {
      setMessage('Could not load planner data.');
    } finally {
      setLoading(false);
    }
  }

  async function loadSchedule(userId) {
    if (!userId) {
      setSchedule([]);
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}/schedule`);
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || 'Could not load schedule.');
        setSchedule([]);
        return;
      }

      setSchedule(data);
    } catch (err) {
      setMessage('Could not load schedule.');
    }
  }

  async function addCourse(courseId) {
    if (!selectedUserId) {
      setMessage('Select a user first.');
      return;
    }

    try {
      const response = await fetch(`/api/users/${selectedUserId}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, term }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || 'Could not add course.');
        return;
      }

      setMessage('Course added to schedule.');
      await loadSchedule(selectedUserId);
    } catch (err) {
      setMessage('Could not add course.');
    }
  }

  async function removeCourse(courseId) {
    try {
      const response = await fetch(`/api/users/${selectedUserId}/schedule/${courseId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        setMessage(data.error || 'Could not remove course.');
        return;
      }

      setMessage('Course removed from schedule.');
      await loadSchedule(selectedUserId);
    } catch (err) {
      setMessage('Could not remove course.');
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadSchedule(selectedUserId);
  }, [selectedUserId]);

  return (
    <main className="page-shell">
      <section className="planner-header">
        <div>
          <p className="eyebrow">Course Planner</p>
          <h1>Build a simple course schedule</h1>
        </div>

        <div className="user-picker">
          <label htmlFor="user">Student</label>
          <select
            id="user"
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {message ? <p className="status-message">{message}</p> : null}

      <section className="controls-row">
        <label htmlFor="term">Schedule term</label>
        <input
          id="term"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Fall 2026"
        />
      </section>

      {loading ? (
        <p className="loading-text">Loading courses...</p>
      ) : (
        <section className="planner-grid">
          <div>
            <h2>Course Catalog</h2>
            <div className="course-list">
              {courses.map((course) => {
                const isScheduled = scheduledCourseIds.has(course.id);

                return (
                  <article className="course-card" key={course.id}>
                    <div>
                      <strong>{course.code}</strong>
                      <h3>{course.title}</h3>
                      <p>{course.description}</p>
                      <span>{course.credits} credits</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => addCourse(course.id)}
                      disabled={isScheduled || !selectedUserId}
                    >
                      {isScheduled ? 'Added' : 'Add'}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="schedule-panel">
            <h2>{selectedUser ? `${selectedUser.name}'s Schedule` : 'Schedule'}</h2>

            {schedule.length === 0 ? (
              <p className="empty-text">No courses selected yet.</p>
            ) : (
              <div className="schedule-list">
                {schedule.map((item) => (
                  <article className="schedule-item" key={item.id}>
                    <div>
                      <strong>{item.course.code}</strong>
                      <p>{item.course.title}</p>
                      <span>{item.term || 'No term selected'}</span>
                    </div>
                    <button type="button" onClick={() => removeCourse(item.courseId)}>
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </section>
      )}
    </main>
  );
}
