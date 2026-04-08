import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import type { Hono } from 'hono';

describe('users router', () => {
  let app: Hono;

  beforeEach(() => {
    app = createApp();
  });

  describe('GET /api/users', () => {
    it('should return list of users', async () => {
      const res = await app.request('/api/users');
      expect(res.status).toBe(200);

      const json = await res.json();
      expect(Array.isArray(json)).toBe(true);
      expect(json.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return user by id', async () => {
      const res = await app.request('/api/users/1');
      expect(res.status).toBe(200);

      const json = await res.json();
      expect(json).toHaveProperty('id', '1');
      expect(json).toHaveProperty('name');
      expect(json).toHaveProperty('email');
    });

    it('should return 404 for non-existent user', async () => {
      const res = await app.request('/api/users/999');
      expect(res.status).toBe(404);

      const json = await res.json();
      expect(json).toHaveProperty('error');
    });
  });

  describe('POST /api/users', () => {
    it('should create a new user', async () => {
      const newUser = {
        name: 'Test User',
        email: 'test@example.com'
      };

      const res = await app.request('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      expect(res.status).toBe(201);

      const json = await res.json();
      expect(json).toHaveProperty('id');
      expect(json.name).toBe(newUser.name);
      expect(json.email).toBe(newUser.email);
    });

    it('should reject invalid input', async () => {
      const invalidUser = {
        name: '',
        email: 'invalid-email'
      };

      const res = await app.request('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidUser)
      });

      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/users/:id', () => {
    it('should update user', async () => {
      const update = { name: 'Updated Name' };

      const res = await app.request('/api/users/1', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update)
      });

      expect(res.status).toBe(200);

      const json = await res.json();
      expect(json.id).toBe('1');
      expect(json.name).toBe(update.name);
    });

    it('should return 404 for non-existent user', async () => {
      const res = await app.request('/api/users/999', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test' })
      });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete user', async () => {
      const res = await app.request('/api/users/2', {
        method: 'DELETE'
      });

      expect(res.status).toBe(200);

      const json = await res.json();
      expect(json).toHaveProperty('success', true);
    });

    it('should return 404 for non-existent user', async () => {
      const res = await app.request('/api/users/999', {
        method: 'DELETE'
      });

      expect(res.status).toBe(404);
    });
  });
});
