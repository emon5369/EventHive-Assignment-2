import type { Response } from "express";

type TResponse<T> = {
  statusCode: number;
  message: string;
  data: T;
};

export const sendResponse = <T>(res: Response, responseData: TResponse<T>): void => {
  const { statusCode, message, data } = responseData;
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};
