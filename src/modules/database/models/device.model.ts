import { MODEL_NAME } from '@/lib/constant/model-name.constant.js';
import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { User } from './user.model.js';

@Table({ tableName: MODEL_NAME.DEVICE, timestamps: true, paranoid: true })
export class Device extends Model<Device, Partial<Device>> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull
  @Column(DataType.STRING)
  declare deviceId: string;

  @AllowNull
  @Column(DataType.TEXT)
  declare deviceToken: string;

  @Column(DataType.TEXT)
  declare refreshHash: string;

  @AllowNull
  @Column(DataType.STRING(8))
  declare otp: string;

  @ForeignKey(() => User)
  @Column(DataType.UUID)
  userId: string;

  @BelongsTo(() => User)
  declare user: User;
}
