import { MODEL_NAME } from '@/lib/constant/model-name.constant.js';
import {
  AllowNull,
  Column,
  DataType,
  Default,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Device } from './device.model.js';

@Table({ tableName: MODEL_NAME.USER, timestamps: true, paranoid: true })
export class User extends Model<User, Partial<User>> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull
  @Column(DataType.STRING)
  declare firstName: string;

  @AllowNull
  @Column(DataType.STRING)
  declare lastName: string;

  @Column(DataType.TEXT)
  declare phone_encrypted: string;

  @Column(DataType.TEXT)
  declare phone_lookup_hash: string;

  @Column(DataType.STRING)
  declare countryCode: string;

  @AllowNull
  @Column(DataType.TEXT)
  declare email_encrypted: string;

  @AllowNull
  @Column(DataType.TEXT)
  declare email_lookup_hash: string;

  @AllowNull
  @Column(DataType.STRING)
  declare username: string;

  @AllowNull
  @Column(DataType.TEXT)
  declare bio: string | null;

  @Default('1.0')
  @Column(DataType.STRING)
  declare encryption_key_version: string;

  @HasMany(() => Device)
  declare devices: Device[];
}
