const db = require('../config/database');

function criar(visita) {
  const sql = `
    INSERT INTO visitas
    (visitante, tipo_visita, campus, instrutor, data, horario, status, observacoes)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
  `;

  const valores = [
    visita.visitante,
    visita.tipo_visita,
    visita.campus,
    visita.instrutor,
    visita.data,
    visita.horario,
    visita.status,
    visita.observacoes
  ];

  return db.query(sql, valores);
}

function listar() {
  return db.query(`
    SELECT id, visitante, tipo_visita, campus, instrutor, data, horario, status, observacoes
    FROM visitas
    ORDER BY data DESC, horario DESC
  `);
}

function excluir(id) {
  return db.query('DELETE FROM visitas WHERE id = $1 RETURNING id', [id]);
}

function buscarPorId(id) {
  return db.query(`
    SELECT id, visitante, tipo_visita, campus, instrutor, data, horario, status, observacoes
    FROM visitas
    WHERE id = $1
  `, [id]);
}

function atualizar(id, visita) {
  const sql = `
    UPDATE visitas SET
      visitante = $1,
      tipo_visita = $2,
      campus = $3,
      instrutor = $4,
      data = $5,
      horario = $6,
      status = $7,
      observacoes = $8
    WHERE id = $9
    RETURNING id
  `;

  const valores = [
    visita.visitante,
    visita.tipo_visita,
    visita.campus,
    visita.instrutor,
    visita.data,
    visita.horario,
    visita.status,
    visita.observacoes,
    id
  ];

  return db.query(sql, valores);
}

module.exports = { criar, listar, excluir, buscarPorId, atualizar };
