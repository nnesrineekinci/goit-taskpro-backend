import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';
import { User } from '../models/user.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  theme: user.theme,
  avatarURL: user.avatarURL,
});

const issueToken = async (user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  user.token = token;
  await user.save();
  return token;
};

export { publicUser };

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw createHttpError(409, 'Email in use');
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  const token = await issueToken(user); // automatic login after registration
  res.status(201).json({ user: publicUser(user), token });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw createHttpError(401, 'Email or password is wrong');
  }
  const token = await issueToken(user);
  res.json({ user: publicUser(user), token });
};

export const logout = async (req, res) => {
  req.user.token = null;
  await req.user.save();
  res.status(204).end();
};
