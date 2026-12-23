import { Schema, model } from 'mongoose';

const boardSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    title: { type: String, required: true, trim: true },
    icon: { type: String, default: 'icon-1' },
    background: { type: String, default: 'none' },
  },
  { versionKey: false, timestamps: true },
);

export const Board = model('board', boardSchema);
