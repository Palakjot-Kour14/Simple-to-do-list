import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

// --- Types ---
interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

// --- In-Memory Store ---
// As requested, we use simple memory storage instead of an external database.
let tasks: Task[] = [
  { id: '1', text: 'Learn React', completed: true, createdAt: Date.now() - 100000 },
  { id: '2', text: 'Build a Flask-like API with Express', completed: false, createdAt: Date.now() }
];

// --- Vite & Static Assets ---
export async function createApp() {
  const app = express();
  
  // Middleware to parse JSON bodies
  app.use(express.json());

  // --- API Routes ---
  app.get('/api/tasks', (req, res) => {
    res.json(tasks);
  });

  app.post('/api/tasks', (req, res) => {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Task text is required' });
    }

    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      completed: false,
      createdAt: Date.now()
    };
    
    tasks.push(newTask);
    res.status(201).json(newTask);
  });

  app.patch('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const { completed, text } = req.body;

    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (completed !== undefined) tasks[taskIndex].completed = completed;
    if (text !== undefined) tasks[taskIndex].text = text;

    res.json(tasks[taskIndex]);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const taskIndex = tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    tasks.splice(taskIndex, 1);
    res.status(204).send();
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  
  return app;
}

async function startServer() {
  const PORT = 3000;
  const app = await createApp();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

// Start the server if this file is run directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer().catch(console.error);
}


// Export for testing
export { startServer };
