import { Schema, model } from 'mongoose';

const columnSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    board: { type: Schema.Types.ObjectId, ref: 'board', required: true },
    title: { type: String, required: true, trim: true },
  },
  { versionKey: false, timestamps: true },
);

export const Column = model('column', columnSchema);
