import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from './server';
import { Express } from 'express';

describe('To-Do List API', () => {
  let app: Express;

  beforeAll(async () => {
    // Set to production to avoid Vite initialization in tests
    process.env.NODE_ENV = 'production';
    app = await createApp();
  });

  it('GET /api/tasks returns a list of tasks', async () => {
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('POST /api/tasks creates a new task', async () => {
    const newTask = { text: 'Test new task' };
    const response = await request(app)
      .post('/api/tasks')
      .send(newTask);
    
    expect(response.status).toBe(201);
    expect(response.body.text).toBe(newTask.text);
    expect(response.body.completed).toBe(false);
    expect(response.body.id).toBeDefined();
  });

  it('POST /api/tasks returns 400 for empty text', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ text: '' });
    
    expect(response.status).toBe(400);
  });

  it('PATCH /api/tasks/:id updates task completion', async () => {
    // First get a task ID
    const tasksResponse = await request(app).get('/api/tasks');
    const taskId = tasksResponse.body[0].id;
    const originalStatus = tasksResponse.body[0].completed;

    const response = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .send({ completed: !originalStatus });
    
    expect(response.status).toBe(200);
    expect(response.body.completed).toBe(!originalStatus);
  });

  it('DELETE /api/tasks/:id removes a task', async () => {
    const responsePost = await request(app)
      .post('/api/tasks')
      .send({ text: 'Task to delete' });
    const taskId = responsePost.body.id;

    const responseDelete = await request(app).delete(`/api/tasks/${taskId}`);
    expect(responseDelete.status).toBe(204);

    const tasksResponse = await request(app).get('/api/tasks');
    const taskIds = tasksResponse.body.map((t: any) => t.id);
    expect(taskIds).not.toContain(taskId);
  });
});
