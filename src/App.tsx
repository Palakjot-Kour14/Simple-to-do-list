import { useState, useEffect, type FormEvent } from 'react';
import { Trash2, Plus } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // --- API Calls ---

  // Fetch all tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTaskText }),
      });
      const newTask = await response.json();
      setTasks([...tasks, newTask]);
      setNewTaskText('');
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });
      const updatedTask = await response.json();
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  return (
    <div className="todo-card">
      <header>
        <h1>My Tasks</h1>
      </header>

      <form onSubmit={addTask} className="input-group">
        <input
          id="task-input"
          type="text"
          placeholder="What needs to be done?"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
        />
        <button id="add-task-btn" type="submit" className="add-btn" aria-label="Add Task">
          <Plus size={20} />
        </button>
      </form>

      {isLoading ? (
        <div className="empty-state">Loading your tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">No tasks yet. Add one above!</div>
      ) : (
        <ul className="task-list">
          {tasks
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((task) => (
              <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id, task.completed)}
                  id={`check-${task.id}`}
                />
                <span className="task-text">{task.text}</span>
                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                  aria-label="Delete Task"
                  id={`delete-${task.id}`}
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

