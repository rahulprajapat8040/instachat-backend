export const normalizePhone = (countryCode: string, phoneNo: string) => {
  return `${countryCode}${phoneNo}`;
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
