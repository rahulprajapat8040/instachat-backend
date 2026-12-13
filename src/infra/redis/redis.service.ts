import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { REDIS_CLIENT } from './redis.provider.js';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async set(key: string, value: string, expiry?: number): Promise<'OK' | null> {
    if (expiry) {
      return this.redis.set(key, value, 'EX', expiry);
    }

    return this.redis.set(key, value);
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async del(key: string): Promise<number> {
    return this.redis.del(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.redis.exists(key)) === 1;
  }

  async expire(key: string, seconds: number): Promise<number> {
    return this.redis.expire(key, seconds);
  }

  async ttl(key: string): Promise<number> {
    return this.redis.ttl(key);
  }

  async hset(key: string, data: Record<string, string>): Promise<number> {
    return this.redis.hset(key, data);
  }

  async hget(key: string, field: string): Promise<string | null> {
    return this.redis.hget(key, field);
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    return this.redis.hgetall(key);
  }

  async incr(key: string): Promise<number> {
    return this.redis.incr(key);
  }

  async eval(
    script: string,
    numberOfKeys: number,
    ...args: (string | number)[]
  ): Promise<unknown> {
    return this.redis.eval(script, numberOfKeys, ...args.map(String));
  }

  async setHashWithExpiry(
    key: string,
    data: Record<string, string>,
    expiry: number,
  ): Promise<void> {
    const result = await this.redis
      .multi()
      .hset(key, data)
      .expire(key, expiry)
      .exec();

    if (!result || result.some(([error]) => error !== null)) {
      throw new Error('Redis transaction failed');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }
}
