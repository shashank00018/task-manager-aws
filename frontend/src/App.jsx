import { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "./api";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [submitting, setSubmitting] = useState(false);

  async function loadTasks() {
    try {
      setLoading(true);
      const data = await getTasks();
      setTasks(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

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
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleComplete(task) {
    try {
      const newStatus = task.status === "completed" ? "pending" : "completed";
      await updateTask(task.taskId, { status: newStatus });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(taskId) {
    try {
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
          onChange={(e) => setDescription(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Task"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet. Add one above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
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
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
