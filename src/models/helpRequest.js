import { Schema, model } from 'mongoose';

const helpSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    email: { type: String, required: true },
    comment: { type: String, required: true },
  },
  { versionKey: false, timestamps: true },
);

export const HelpRequest = model('helpRequest', helpSchema);
