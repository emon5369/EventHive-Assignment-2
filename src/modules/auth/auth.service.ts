import bcrypt from "bcryptjs";
import type { LoginUserInput, RegisterUserInput } from "./auth.interface";
import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import jwt from "jsonwebtoken";
import config from "../../config/env";

const registerUser = async (payload: RegisterUserInput) => {
  const { name, email, password, role } = payload;

  if (!name || !email || !password) {
    throw new AppError(
      400,
      "Missing required fields: name, email, and password are required",
    );
  }

  if (role && role !== "attendee" && role !== "organizer") {
    throw new AppError(
      400,
      "Invalid role. Role must be either 'attendee' or 'organizer'",
    );
  }

  const existingUser = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );
  if (existingUser.rows.length > 0) {
    throw new AppError(409, "This email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result =
    role === undefined
      ? await pool.query(
          `
          INSERT INTO users (name, email, password) 
          VALUES ($1, $2, $3) 
          RETURNING id, name, email, role, created_at, updated_at
          `,
          [name, email, hashedPassword],
        )
      : await pool.query(
          `
          INSERT INTO users (name, email, password, role) 
          VALUES ($1, $2, $3, $4) 
          RETURNING id, name, email, role, created_at, updated_at
          `,
          [name, email, hashedPassword, role],
        );
  return result.rows[0];
};

const loginUser = async (payload: LoginUserInput) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError(
      400,
      "Missing required fields: email and password are required",
    );
  }

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const user = result.rows[0];
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const checkPassword = await bcrypt.compare(password, user.password);
  if (!checkPassword) {
    throw new AppError(401, "Invalid email or password");
  }
  delete user.password;
  delete user.created_at;
  delete user.updated_at;

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(jwtPayload, config.jwtSecret, {
    // @ts-ignore
    expiresIn: config.jwtExpiresIn, 
  });

  return { token, user };
};

export const authService = { registerUser, loginUser };
