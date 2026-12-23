import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { isValidId } from '../middlewares/isValidId.js';
import { upload } from '../middlewares/upload.js';
import { schemas, validate } from '../utils/validation.js';
import * as auth from '../controllers/auth.js';
import * as users from '../controllers/users.js';
import * as boards from '../controllers/boards.js';
import * as columns from '../controllers/columns.js';
import * as cards from '../controllers/cards.js';

const router = Router();

router.post('/auth/register', validate(schemas.register), auth.register);
router.post('/auth/login', validate(schemas.login), auth.login);
router.post('/auth/logout', authenticate, auth.logout);

router.get('/users/current', authenticate, users.getCurrent);
router.patch('/users/profile', authenticate, validate(schemas.profile), users.updateProfile);
router.patch('/users/theme', authenticate, validate(schemas.theme), users.updateTheme);
router.patch('/users/avatar', authenticate, upload.single('avatar'), users.updateAvatar);
router.post('/users/help', authenticate, validate(schemas.help), users.sendHelp);

router.get('/boards', authenticate, boards.getBoards);
router.post('/boards', authenticate, validate(schemas.board), boards.createBoard);
router.get('/boards/:id', authenticate, isValidId('id'), boards.getBoard);
router.patch('/boards/:id', authenticate, isValidId('id'), validate(schemas.boardUpdate), boards.updateBoard);
router.delete('/boards/:id', authenticate, isValidId('id'), boards.deleteBoard);

router.post('/boards/:boardId/columns', authenticate, isValidId('boardId'), validate(schemas.column), columns.createColumn);
router.patch('/columns/:id', authenticate, isValidId('id'), validate(schemas.column), columns.updateColumn);
router.delete('/columns/:id', authenticate, isValidId('id'), columns.deleteColumn);

router.post('/columns/:columnId/cards', authenticate, isValidId('columnId'), validate(schemas.card), cards.createCard);
router.patch('/cards/:id', authenticate, isValidId('id'), validate(schemas.cardUpdate), cards.updateCard);
router.patch('/cards/:id/move', authenticate, isValidId('id'), validate(schemas.cardMove), cards.moveCard);
router.delete('/cards/:id', authenticate, isValidId('id'), cards.deleteCard);

export default router;
