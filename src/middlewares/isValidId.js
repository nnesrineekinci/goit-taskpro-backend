import { isValidObjectId } from 'mongoose';
import createHttpError from 'http-errors';

export const isValidId = (...names) => (req, res, next) => {
  for (const name of names) {
    if (!isValidObjectId(req.params[name])) {
      return next(createHttpError(400, `${name} is not a valid id`));
    }
  }
  next();
};
