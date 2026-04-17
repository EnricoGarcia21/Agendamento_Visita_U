const repo = require('../repositories/visitasRepository');

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizarVisita(dados) {
  return {
    visitante: dados.visitante.trim(),
    tipo_visita: dados.tipo_visita,
    campus: dados.campus,
    instrutor: dados.instrutor.trim(),
    data: dados.data,
    horario: dados.horario,
    status: dados.status || 'agendado',
    observacoes: dados.observacoes ? dados.observacoes.trim() : null
  };
}

async function criarVisita(dados) {
  await repo.criar(normalizarVisita(dados));
}

async function listarVisitas() {
  const { rows } = await repo.listar();
  return rows;
}

async function excluirVisita(id) {
  const resultado = await repo.excluir(id);
  if (resultado.rowCount === 0) {
    throw createHttpError(404, 'Visita nao encontrada.');
  }
}

async function buscarVisitaPorId(id) {
  const resultado = await repo.buscarPorId(id);
  if (resultado.rows.length === 0) {
    throw createHttpError(404, 'Visita nao encontrada.');
  }
  return resultado.rows[0];
}

async function atualizarVisita(id, dados) {
  const resultado = await repo.atualizar(id, normalizarVisita(dados));
  if (resultado.rowCount === 0) {
    throw createHttpError(404, 'Visita nao encontrada.');
  }
}

module.exports = { criarVisita, listarVisitas, excluirVisita, buscarVisitaPorId, atualizarVisita };
