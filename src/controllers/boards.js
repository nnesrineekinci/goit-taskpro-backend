import createHttpError from 'http-errors';
import { Board } from '../models/board.js';
import { Column } from '../models/column.js';
import { Card } from '../models/card.js';

const findOwnBoard = async (id, owner) => {
  const board = await Board.findOne({ _id: id, owner });
  if (!board) throw createHttpError(404, 'Board not found');
  return board;
};

export const getBoards = async (req, res) => {
  const boards = await Board.find({ owner: req.user._id }).sort({ createdAt: 1 });
  res.json({ boards });
};

export const createBoard = async (req, res) => {
  const board = await Board.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ board });
};

// board with its columns and the cards of every column
export const getBoard = async (req, res) => {
  const board = await findOwnBoard(req.params.id, req.user._id);
  const columns = await Column.find({ board: board._id }).sort({ createdAt: 1 }).lean();
  const cards = await Card.find({ board: board._id }).sort({ createdAt: 1 }).lean();
  const result = columns.map((column) => ({
    ...column,
    cards: cards.filter((card) => String(card.column) === String(column._id)),
  }));
  res.json({ board, columns: result });
};

export const updateBoard = async (req, res) => {
  const board = await findOwnBoard(req.params.id, req.user._id);
  Object.assign(board, req.body);
  await board.save();
  res.json({ board });
};

export const deleteBoard = async (req, res) => {
  const board = await findOwnBoard(req.params.id, req.user._id);
  await Card.deleteMany({ board: board._id });
  await Column.deleteMany({ board: board._id });
  await board.deleteOne();
  res.json({ id: board._id });
};

export { findOwnBoard };
