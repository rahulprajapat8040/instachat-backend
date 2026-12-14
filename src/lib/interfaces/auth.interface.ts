
export interface IDeviceUpsert {
  userId: string;
  deviceId: string;
  deviceToken?: string;
  refreshHash?: string;
  otp?: string;
}

export interface IJwtPayload {
  deviceId: string;
  userId: string;
}