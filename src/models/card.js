import { Schema, model } from 'mongoose';

export const PRIORITIES = ['without', 'low', 'medium', 'high'];

const cardSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    board: { type: Schema.Types.ObjectId, ref: 'board', required: true },
    column: { type: Schema.Types.ObjectId, ref: 'column', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: PRIORITIES, default: 'without' },
    deadline: { type: Date, required: true },
  },
  { versionKey: false, timestamps: true },
);

export const Card = model('card', cardSchema);
