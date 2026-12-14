import { RESPONSE_MESSAGE } from '../constant/response-message.constant.js';

export const normalizePhone = (countryCode: string, phoneNo: string) => {
  return `${countryCode}${phoneNo}`;
};

export const parsePhoneNo = (countryCode: string, phoneNo: string) => {
  return phoneNo.startsWith(countryCode)
    ? phoneNo.slice(countryCode.length)
    : phoneNo;
};

export const responseSender = <T>(
  message: string,
  status: number,
  success: boolean,
  data: T,
) => {
  return {
    message,
    status,
    success,
    data,
  };
};

export const notFoundMessage = (entity: string) => {
  return `${entity} ${RESPONSE_MESSAGE.NOT_FOUND}`;
};
