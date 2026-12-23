import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { User } from '../models/user.js';

export const authenticate = async (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw createHttpError(401, 'Not authorized');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw createHttpError(401, 'Not authorized');
  }

  const user = await User.findById(payload.id);
  if (!user || user.token !== token) throw createHttpError(401, 'Not authorized');

  req.user = user;
  next();
};
