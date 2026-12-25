
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";

import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";

import {
  createUser,
  findByEmail,
} from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);

  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();

  const existing = await findByEmail(email);

  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);

  const user = await createUser(name, email, passwordHash);

  res.status(201).json({
    message: "Registered successfully",
    user,
  });
}

export async function login(req, res) {
  const error = validateLogin(req.body);

  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(
    req.body.password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id);

  res.cookie(COOKIE_NAME, token, cookieOptions);

  const { password_hash, ...safeUser } = user;

  res.status(200).json({
    message: "Login successful",
    user: safeUser,
  });
}

export async function currentUser(req, res) {
  res.status(200).json({
    user: req.user,
  });
}

export async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);

  res.status(200).json({
    message: "Logged out successfully",
  });
}
