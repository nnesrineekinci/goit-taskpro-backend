import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import { User } from '../models/user.js';
import { HelpRequest } from '../models/helpRequest.js';
import { publicUser } from './auth.js';
import { uploadAvatar } from '../utils/cloudinary.js';
import { sendHelpEmail } from '../utils/mailer.js';

export const getCurrent = (req, res) => {
  res.json({ user: publicUser(req.user) });
};

export const updateProfile = async (req, res) => {
  const { name, email, password } = req.body;
  if (email && email.toLowerCase() !== req.user.email) {
    if (await User.findOne({ email: email.toLowerCase() })) {
      throw createHttpError(409, 'Email in use');
    }
    req.user.email = email;
  }
  if (name) req.user.name = name;
  if (password) req.user.password = await bcrypt.hash(password, 10);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
};

export const updateTheme = async (req, res) => {
  req.user.theme = req.body.theme;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
};

export const updateAvatar = async (req, res) => {
  if (!req.file) throw createHttpError(400, 'Image file is required (field "avatar")');
  req.user.avatarURL = await uploadAvatar(req.file.buffer);
  await req.user.save();
  res.json({ avatarURL: req.user.avatarURL });
};

export const sendHelp = async (req, res) => {
  const { email, comment } = req.body;
  await HelpRequest.create({ owner: req.user._id, email, comment });
  try {
    await sendHelpEmail({ from: email, comment });
  } catch {
    // the request is already saved, a mail problem must not break the user's flow
  }
  res.status(201).json({ message: 'Help request sent' });
};
