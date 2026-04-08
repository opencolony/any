import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  email: z.string().email()
});

const CreateUserSchema = UserSchema.omit({ id: true });
const UpdateUserSchema = CreateUserSchema.partial();

export type User = z.infer<typeof UserSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

const users: User[] = [
  { id: '1', name: 'Alice', email: 'alice@example.com' },
  { id: '2', name: 'Bob', email: 'bob@example.com' }
];

export const usersRouter = new Hono()
  .get('/', (c) => {
    return c.json(users);
  })
  .get('/:id', (c) => {
    const id = c.req.param('id');
    const user = users.find((u) => u.id === id);

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json(user);
  })
  .post('/', zValidator('json', CreateUserSchema), async (c) => {
    const input = c.req.valid('json');
    const newUser: User = {
      id: String(users.length + 1),
      ...input
    };
    users.push(newUser);
    return c.json(newUser, 201);
  })
  .patch('/:id', zValidator('json', UpdateUserSchema), async (c) => {
    const id = c.req.param('id');
    const input = c.req.valid('json');
    const userIndex = users.findIndex((u) => u.id === id);

    if (userIndex === -1) {
      return c.json({ error: 'User not found' }, 404);
    }

    users[userIndex] = { ...users[userIndex], ...input } as User;
    return c.json(users[userIndex]);
  })
  .delete('/:id', (c) => {
    const id = c.req.param('id');
    const userIndex = users.findIndex((u) => u.id === id);

    if (userIndex === -1) {
      return c.json({ error: 'User not found' }, 404);
    }

    users.splice(userIndex, 1);
    return c.json({ success: true });
  });
