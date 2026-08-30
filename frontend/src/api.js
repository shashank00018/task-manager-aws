const API_URL = import.meta.env.VITE_API_URL;
const API_KEY = import.meta.env.VITE_API_KEY;

function getHeaders() {
  if (!API_KEY) {
    throw new Error("API key is required");
  }

  return {
    "Content-Type": "application/json",
    "x-api-key": API_KEY,
  };
}

export async function getTasks() {
  const response = await fetch(`${API_URL}/tasks`, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to fetch tasks");
  }

  return response.json();
}

export async function createTask(task) {
  const response = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to create task");
  }

  return response.json();
}

export async function updateTask(taskId, updates) {
  const response = await fetch(`${API_URL}/tasks/${taskId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to update task");
  }

  return response.json();
}

export async function deleteTask(taskId) {
  const response = await fetch(`${API_URL}/tasks/${taskId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to delete task");
  }

  return response.json();
}