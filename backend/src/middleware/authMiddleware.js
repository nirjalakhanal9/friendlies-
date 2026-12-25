import { COOKIE_NAME, verifyToken } from '../utils/token.js';
import { findById } from '../models/userModel.js';
import { AppError } from '../utils/AppError.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      return next(new AppError('Please log in to continue', 401));
    }

    let payload;

    try {
      payload = verifyToken(token);
    } catch (error) {
      return next(
        new AppError('Your session has expired. Please log in again.', 401)
      );
    }

    const user = await findById(payload.id);

    if (!user) {
      return next(new AppError('User account not found', 401));
    }

    if (user.status === 'suspended') {
      return next(new AppError('This account has been suspended. Contact Friendlies support.', 403));
    }

    req.user = user;
    req.userId = user.id;

    return next();
  } catch (error) {
    return next(error);
  }
}

export const protect = requireAuth;
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(new AppError('Access denied. Admin permission required.', 403));
  return next();
}
