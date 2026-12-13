import { RedisModule } from '@/infra/redis/redis.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/database.module.js';

export const Modules = [DatabaseModule, AuthModule, RedisModule];
