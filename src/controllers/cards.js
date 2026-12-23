import createHttpError from 'http-errors';
import { Card } from '../models/card.js';
import { findOwnColumn } from './columns.js';

const findOwnCard = async (id, owner) => {
  const card = await Card.findOne({ _id: id, owner });
  if (!card) throw createHttpError(404, 'Card not found');
  return card;
};

export const createCard = async (req, res) => {
  const column = await findOwnColumn(req.params.columnId, req.user._id);
  const card = await Card.create({
    ...req.body,
    column: column._id,
    board: column.board,
    owner: req.user._id,
  });
  res.status(201).json({ card });
};

export const updateCard = async (req, res) => {
  const card = await findOwnCard(req.params.id, req.user._id);
  Object.assign(card, req.body);
  await card.save();
  res.json({ card });
};

// a card can only be moved to another column of the same board
export const moveCard = async (req, res) => {
  const card = await findOwnCard(req.params.id, req.user._id);
  const column = await findOwnColumn(req.body.columnId, req.user._id);
  if (String(column.board) !== String(card.board)) {
    throw createHttpError(400, 'Column belongs to another board');
  }
  card.column = column._id;
  await card.save();
  res.json({ card });
};

export const deleteCard = async (req, res) => {
  const card = await findOwnCard(req.params.id, req.user._id);
  await card.deleteOne();
  res.json({ id: card._id });
};
