import createHttpError from 'http-errors';
import { Column } from '../models/column.js';
import { Card } from '../models/card.js';
import { findOwnBoard } from './boards.js';

const findOwnColumn = async (id, owner) => {
  const column = await Column.findOne({ _id: id, owner });
  if (!column) throw createHttpError(404, 'Column not found');
  return column;
};

export const createColumn = async (req, res) => {
  const board = await findOwnBoard(req.params.boardId, req.user._id);
  const column = await Column.create({ title: req.body.title, board: board._id, owner: req.user._id });
  res.status(201).json({ column: { ...column.toObject(), cards: [] } });
};

export const updateColumn = async (req, res) => {
  const column = await findOwnColumn(req.params.id, req.user._id);
  column.title = req.body.title;
  await column.save();
  res.json({ column });
};

export const deleteColumn = async (req, res) => {
  const column = await findOwnColumn(req.params.id, req.user._id);
  await Card.deleteMany({ column: column._id });
  await column.deleteOne();
  res.json({ id: column._id });
};

export { findOwnColumn };
