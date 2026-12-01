import type { RequestHandler } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendSuccess } from "../../utils/response";
import { AppError } from "../../utils/AppError";
import { validateSignup, validateLogin } from "./auth.validation";
import * as authService from "./auth.service";

export const signup: RequestHandler = catchAsync(async (req, res) => {
  const input = validateSignup(req.body);
  if (!input) {
    throw new AppError(400, "Invalid signup data");
  }

  const result = await authService.signup(input);
  sendSuccess(res, result, "User registered successfully", 201);
});

export const login: RequestHandler = catchAsync(async (req, res) => {
  const input = validateLogin(req.body);
  if (!input) {
    throw new AppError(400, "Invalid login data");
  }

  const result = await authService.login(input);
  sendSuccess(res, result, "Login successful");
});
