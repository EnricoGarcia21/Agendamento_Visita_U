const repo = require('../repositories/visitasRepository');

async function criarVisita(dados) {
  if (!dados.visitante || !dados.data) {
    throw new Error('Campos obrigatórios não preenchidos');
  }
  await repo.criar(dados);
}

async function listarVisitas() {
  const { rows } = await repo.listar();
  return rows;
}

async function excluirVisita(id) {
  await repo.excluir(id);
}

async function buscarVisitaPorId(id) {
  const resultado = await repo.buscarPorId(id);
  if (resultado.rows.length === 0) {
    return null;
  }
  return resultado.rows[0];
}

async function atualizarVisita(id, dados) {
  if (!dados.visitante || !dados.data) {
    throw new Error('Campos obrigatórios não preenchidos');
  }
  await repo.atualizar(id, dados);
}

module.exports = { criarVisita, listarVisitas, excluirVisita, buscarVisitaPorId, atualizarVisita };
