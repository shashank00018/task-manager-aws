import { useEffect, useState } from "react";
<<<<<<< HEAD
import { getTasks, createTask, updateTask, deleteTask } from "./api";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
=======
import { getCurrentUser, signOut } from "aws-amplify/auth";
import Login from "./login";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./api";

export default  function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

>>>>>>> master
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [submitting, setSubmitting] = useState(false);

<<<<<<< HEAD
  async function loadTasks() {
    try {
      setLoading(true);
      const data = await getTasks();
      setTasks(data);
      setError("");
    } catch (err) {
      setError(err.message);
=======
  // Check whether the user is already logged in
  async function checkUser() {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (err) {
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }

  useEffect(() => {
    checkUser();
  }, []);

  // Load tasks only after login
  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Failed to load tasks");
>>>>>>> master
    } finally {
      setLoading(false);
    }
  }

<<<<<<< HEAD
  useEffect(() => {
    loadTasks();
  }, []);

  async function handleAddTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setSubmitting(true);
      await createTask({ title, description, priority });
      setTitle("");
      setDescription("");
      setPriority("medium");
      await loadTasks(); // Refresh from the database, per the assignment's Add -> Refresh -> View flow
    } catch (err) {
      setError(err.message);
=======
  async function handleAddTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await createTask({
        title,
        description,
        priority,
      });

      setTitle("");
      setDescription("");
      setPriority("medium");

      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to create task");
>>>>>>> master
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleComplete(task) {
    try {
<<<<<<< HEAD
      const newStatus = task.status === "completed" ? "pending" : "completed";
      await updateTask(task.taskId, { status: newStatus });
      await loadTasks();
    } catch (err) {
      setError(err.message);
=======
      setError("");

      const newStatus =
        task.status === "completed"
          ? "pending"
          : "completed";

      await updateTask(task.taskId, {
        status: newStatus,
      });

      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to update task");
>>>>>>> master
    }
  }

  async function handleDelete(taskId) {
    try {
<<<<<<< HEAD
      await deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const pendingCount = tasks.filter((t) => t.status !== "completed").length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="app">
      <h1>Task Manager</h1>

      <div className="summary">
        <span className="badge pending">Pending: {pendingCount}</span>
        <span className="badge completed">Completed: {completedCount}</span>
        <span className="badge total">Total: {tasks.length}</span>
      </div>

      <form className="task-form" onSubmit={handleAddTask}>
=======
      setError("");

      await deleteTask(taskId);

      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to delete task");
    }
  }

  async function handleLogout() {
    try {
      await signOut();

      setUser(null);
      setTasks([]);
    } catch (err) {
      setError(err.message || "Failed to logout");
    }
  }

  // While checking authentication
  if (checkingAuth) {
    return (
      <div className="app">
        <p>Checking authentication...</p>
      </div>
    );
  }

  // If not logged in, show Login page
  if (!user) {
    return <Login onLogin={checkUser} />;
  }

  const pendingCount = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  return (
    <div className="app">
      <div className="header">
        <div>
          <h1>Task Manager</h1>
          <p>Welcome, {user.username}</p>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="summary">
        <span className="badge pending">
          Pending: {pendingCount}
        </span>

        <span className="badge completed">
          Completed: {completedCount}
        </span>

        <span className="badge total">
          Total: {tasks.length}
        </span>
      </div>

      <form
        className="task-form"
        onSubmit={handleAddTask}
      >
>>>>>>> master
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
<<<<<<< HEAD
=======

>>>>>>> master
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
<<<<<<< HEAD
          onChange={(e) => setDescription(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
=======
          onChange={(e) =>
            setDescription(e.target.value)
          }
        />

        <select
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value)
          }
        >
>>>>>>> master
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
<<<<<<< HEAD
        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Task"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
=======

        <button
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Adding..."
            : "Add Task"}
        </button>
      </form>

      {error && (
        <p className="error">{error}</p>
      )}
>>>>>>> master

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet. Add one above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
<<<<<<< HEAD
            <li key={task.taskId} className={`task priority-${task.priority}`}>
              <div className="task-main">
                <input
                  type="checkbox"
                  checked={task.status === "completed"}
                  onChange={() => toggleComplete(task)}
                />
                <div>
                  <div className={task.status === "completed" ? "title done" : "title"}>
                    {task.title}
                  </div>
                  {task.description && <div className="description">{task.description}</div>}
                  <div className="meta">
                    <span className={`tag ${task.priority}`}>{task.priority}</span>
                  </div>
                </div>
              </div>
              <button className="delete-btn" onClick={() => handleDelete(task.taskId)}>
=======
            <li
              key={task.taskId}
              className={`task priority-${task.priority}`}
            >
              <div className="task-main">
                <input
                  type="checkbox"
                  checked={
                    task.status === "completed"
                  }
                  onChange={() =>
                    toggleComplete(task)
                  }
                />

                <div>
                  <div
                    className={
                      task.status === "completed"
                        ? "title done"
                        : "title"
                    }
                  >
                    {task.title}
                  </div>

                  {task.description && (
                    <div className="description">
                      {task.description}
                    </div>
                  )}

                  <div className="meta">
                    <span
                      className={`tag ${task.priority}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>

              <button
                className="delete-btn"
                onClick={() =>
                  handleDelete(task.taskId)
                }
              >
>>>>>>> master
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> master
