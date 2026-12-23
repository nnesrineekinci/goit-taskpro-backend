import Joi from 'joi';
import createHttpError from 'http-errors';
import { PRIORITIES } from '../models/card.js';

const email = Joi.string()
  .pattern(/^[A-Za-z0-9._%+\-!#$&'*/=?^`{|}~]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)+$/)
  .messages({ 'string.pattern.base': 'Email is not valid' });
const password = Joi.string().min(8).max(64).pattern(/^\S+$/).messages({
  'string.pattern.base': 'Password must not contain spaces',
});
const name = Joi.string().min(2).max(32);
const title = Joi.string().trim().min(1).max(100);

// Past dates are rejected. One day of tolerance covers the client's time zone
// (a date picked as "today" can be a few hours before UTC midnight).
const deadline = Joi.date().custom((value, helpers) => {
  const limit = new Date();
  limit.setUTCHours(0, 0, 0, 0);
  limit.setUTCDate(limit.getUTCDate() - 1);
  return value < limit ? helpers.error('date.min', { limit }) : value;
});

export const schemas = {
  register: Joi.object({ name: name.required(), email: email.required(), password: password.required() }),
  login: Joi.object({ email: email.required(), password: password.required() }),
  profile: Joi.object({ name, email, password }).min(1),
  theme: Joi.object({ theme: Joi.string().valid('light', 'violet', 'dark').required() }),
  help: Joi.object({
    email: email.required(),
    comment: Joi.string().trim().min(5).max(1000).required(),
  }),
  board: Joi.object({
    title: title.required(),
    icon: Joi.string().max(30),
    background: Joi.string().max(60),
  }),
  boardUpdate: Joi.object({
    title,
    icon: Joi.string().max(30),
    background: Joi.string().max(60),
  }).min(1),
  column: Joi.object({ title: title.required() }),
  card: Joi.object({
    title: title.required(),
    description: Joi.string().trim().min(1).max(1000).required(),
    priority: Joi.string().valid(...PRIORITIES),
    deadline: deadline.required(),
  }),
  cardUpdate: Joi.object({
    title,
    description: Joi.string().trim().min(1).max(1000),
    priority: Joi.string().valid(...PRIORITIES),
    deadline,
  }).min(1),
  cardMove: Joi.object({ columnId: Joi.string().hex().length(24).required() }),
};

export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    return next(createHttpError(400, error.details.map((d) => d.message).join('; ')));
  }
  req.body = value;
  next();
};
