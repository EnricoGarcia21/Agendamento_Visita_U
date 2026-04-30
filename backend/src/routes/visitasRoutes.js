const express = require('express');
const { body, param, validationResult } = require('express-validator');
const controller = require('../controllers/visitasController');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Dados invalidos.',
      errors: errors.array()
    });
  }
  next();
};

const idValidator = param('id')
  .isInt({ min: 1 })
  .withMessage('id precisa ser um numero inteiro positivo')
  .toInt();

function isTodayOrFuture(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const visitDate = new Date(`${value}T00:00:00`);
  return visitDate >= today;
}

const visitaValidators = [
  body('visitante')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('visitante deve ter entre 3 e 120 caracteres'),
  body('tipo_visita')
    .isIn(['individual', 'escola'])
    .withMessage('tipo_visita invalido'),
  body('campus')
    .isIn(['1', '2'])
    .withMessage('campus invalido'),
  body('instrutor')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('instrutor deve ter entre 3 e 120 caracteres'),
  body('data')
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('data invalida')
    .bail()
    .custom(isTodayOrFuture)
    .withMessage('data nao pode ser anterior a hoje'),
  body('horario')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('horario invalido'),
  body('status')
    .optional()
    .isIn(['agendado', 'concluido', 'cancelado'])
    .withMessage('status invalido'),
  body('observacoes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('observacoes deve ter no maximo 500 caracteres')
];

router.post('/', visitaValidators, validate, controller.criar);
router.get('/', controller.listar);
router.get('/:id', idValidator, validate, controller.buscarPorId);
router.put('/:id', [idValidator, ...visitaValidators], validate, controller.atualizar);
router.delete('/:id', idValidator, validate, controller.excluir);

module.exports = router;
