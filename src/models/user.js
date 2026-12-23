import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    theme: { type: String, enum: ['light', 'violet', 'dark'], default: 'violet' },
    avatarURL: { type: String, default: '' },
    token: { type: String, default: null },
  },
  { versionKey: false, timestamps: true },
);

export const User = model('user', userSchema);
