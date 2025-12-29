const service = require('../services/visitasService');

async function criar(req, res) {
  try {
    await service.criarVisita(req.body);
    res.status(201).json({ message: 'Visita criada' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

async function listar(req, res) {
  const visitas = await service.listarVisitas();
  res.json(visitas);
}

async function excluir(req, res) {
  try {
    await service.excluirVisita(req.params.id);
    res.sendStatus(204);
  } catch (e) {
    res.status(500).json({ error: 'Erro ao excluir visita.' });
  }
}

async function buscarPorId(req, res) {
  try {
    const visita = await service.buscarVisitaPorId(req.params.id);
    if (visita) {
      res.json(visita);
    } else {
      res.status(404).json({ message: 'Visita não encontrada' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Erro ao buscar visita.' });
  }
}

async function atualizar(req, res) {
  try {
    await service.atualizarVisita(req.params.id, req.body);
    res.status(200).json({ message: 'Visita atualizada' });
  } catch (e) {
    if (e.message === 'Campos obrigatórios não preenchidos') {
      res.status(400).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'Erro ao atualizar visita.' });
    }
  }
}

module.exports = { criar, listar, excluir, buscarPorId, atualizar };