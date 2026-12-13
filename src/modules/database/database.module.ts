import { Global, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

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
    }),
  ],
  exports: [SequelizeModule],
})
export class DatabaseModule {}