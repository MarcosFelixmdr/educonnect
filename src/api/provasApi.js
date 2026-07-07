import api from './axios';

// Provas
export const getProvaByCurso = (cursoId) => api.get(`/provas/curso/${cursoId}`);
export const createProva = (data) => api.post('/provas', data);
export const updateProva = (id, data) => api.put(`/provas/${id}`, data);
export const deleteProva = (id) => api.delete(`/provas/${id}`);

// Questões
export const getQuestoesByProva = (provaId) => api.get(`/questoes/prova/${provaId}`);
export const createQuestao = (data) => api.post('/questoes', data);
export const updateQuestao = (id, data) => api.put(`/questoes/${id}`, data);
export const deleteQuestao = (id) => api.delete(`/questoes/${id}`);

// Resultados
export const getResultado = (provaId, aprendizId) => api.get(`/resultados/prova/${provaId}/aprendiz/${aprendizId}`);
export const submeterRespostas = (data) => api.post('/resultados/submeter', data);
