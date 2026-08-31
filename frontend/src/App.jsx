import { useEffect, useState } from "react";
import {
  getCurrentUser,
  fetchUserAttributes,
  signOut,
} from "aws-amplify/auth";

import Login from "./login";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./api";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [submitting, setSubmitting] = useState(false);

  // Check whether the user is already logged in
  async function checkUser() {
    try {
      const currentUser = await getCurrentUser();
      const attributes = await fetchUserAttributes();

      setUser({
        ...currentUser,
        email: attributes.email,
      });
    } catch (err) {
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }

  // Load tasks from the backend
  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  // Check authentication when the app starts
  useEffect(() => {
    checkUser();
  }, []);

  // Load tasks after user logs in
  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user]);

  // Add a new task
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
    } finally {
      setSubmitting(false);
    }
  }

  // Mark task as completed or pending
  async function toggleComplete(task) {
    try {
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
    }
  }

  // Delete a task
  async function handleDelete(taskId) {
    try {
      setError("");

      await deleteTask(taskId);

      await loadTasks();
    } catch (err) {
      setError(err.message || "Failed to delete task");
    }
  }

  // Logout user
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

  // If user is not logged in
  if (!user) {
    return <Login onLogin={checkUser} />;
  }

  // Calculate pending tasks
  const pendingCount = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  // Calculate completed tasks
  const completedCount = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  // Get the name from the email
  const displayName = user.email
    ? user.email.split("@")[0]
    : "User";

  return (
    <div className="app">
      <div className="header">
        <div>
          <h1>Task Manager</h1>

          <p>Welcome, {displayName}</p>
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
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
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
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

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

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet. Add one above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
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
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}