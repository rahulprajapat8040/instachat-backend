import { Global, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Models } from './models/index.js';

@Global()
@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: 'postgres',
      uri: process.env.DATABASE_URL,
      autoLoadModels: true,
      synchronize: true,
      logging: false,
      //   models,
      sync: { alter: true },
      define: {
        freezeTableName: true,
      },
      models: Models,
    }),
    SequelizeModule.forFeature(Models),
  ],
  exports: [SequelizeModule],
})
export class DatabaseModule {}