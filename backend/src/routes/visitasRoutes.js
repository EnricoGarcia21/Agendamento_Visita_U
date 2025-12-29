const express = require('express');
const { body, validationResult } = require('express-validator');
const controller = require('../controllers/visitasController');

const router = express.Router();

const validate = (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return res.status(400).json({ errors: errors.array() });
	}
	next();
};

const visitaValidators = [
	body('visitante').trim().notEmpty().withMessage('visitante é obrigatório'),
	body('data').notEmpty().withMessage('data é obrigatória'),
	body('campus').notEmpty().withMessage('campus é obrigatório'),
	body('instrutor').trim().notEmpty().withMessage('instrutor é obrigatório'),
	body('horario').notEmpty().withMessage('horário é obrigatório')
];

router.post('/', visitaValidators, validate, controller.criar);
router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.put('/:id', visitaValidators, validate, controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
