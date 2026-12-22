import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  it('rejects registration when the email is already in use', async () => {
    const userModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: 'existing-user' }),
      }),
    };
    const service = new UsersService(userModel as never);

    await expect(
      service.register({
        name: 'Chess Player',
        email: 'player@example.com',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('hashes the password and returns no password field', async () => {
    const userModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      }),
      create: vi.fn().mockResolvedValue({
        toObject: () => ({
          _id: 'new-user',
          name: 'Chess Player',
          email: 'player@example.com',
          password: 'hashed-password',
        }),
      }),
    };
    const service = new UsersService(userModel as never);

    const result = await service.register({
      name: 'Chess Player',
      email: 'PLAYER@example.com',
      password: 'password123',
    });

    expect(result).not.toHaveProperty('password');
    expect(result.email).toBe('player@example.com');
    expect(userModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'player@example.com',
        password: expect.not.stringMatching('password123'),
      }),
    );
  });
});
