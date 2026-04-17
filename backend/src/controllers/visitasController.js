const service = require('../services/visitasService');
const { asyncHandler } = require('../middlewares/asyncHandler');

const criar = asyncHandler(async function criar(req, res) {
  await service.criarVisita(req.body);
  res.status(201).json({ message: 'Visita criada com sucesso.' });
});

const listar = asyncHandler(async function listar(req, res) {
  const visitas = await service.listarVisitas();
  res.json(visitas);
});

const excluir = asyncHandler(async function excluir(req, res) {
  await service.excluirVisita(req.params.id);
  res.sendStatus(204);
});

const buscarPorId = asyncHandler(async function buscarPorId(req, res) {
  const visita = await service.buscarVisitaPorId(req.params.id);
  res.json(visita);
});

const atualizar = asyncHandler(async function atualizar(req, res) {
  await service.atualizarVisita(req.params.id, req.body);
  res.status(200).json({ message: 'Visita atualizada com sucesso.' });
});

module.exports = { criar, listar, excluir, buscarPorId, atualizar };
