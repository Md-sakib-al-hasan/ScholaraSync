import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Prisma } from "@prisma/client";
import AppError from "../errors/AppError";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  let success = false;
  let message = error?.message || "Something went wrong!";
  let errorDetails = error;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = StatusCodes.CONFLICT;
      message = "Unique constraint failed";
      errorDetails = error.meta;
    } else if (error.code === "P2025") {
      statusCode = StatusCodes.NOT_FOUND;
      message = (error.meta?.cause as string) || "Record not found";
      errorDetails = error.meta;
    } else if (error.code === "P2003") {
      statusCode = StatusCodes.CONFLICT;
      message = "This record cannot be deleted because it is being used elsewhere.";
      errorDetails = error.meta;
    }
  } else if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message as string;
  } else if (error instanceof Error) {
    message = error.message;
  }

  res.status(statusCode).json({
    success,
    message,
    error: errorDetails,
  });
};

export default globalErrorHandler;