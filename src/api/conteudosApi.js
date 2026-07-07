import api from './axios';

export const getConteudosByCurso = (cursoId) => api.get(`/conteudos/curso/${cursoId}`);
export const getConteudoById = (id) => api.get(`/conteudos/${id}`);
export const createConteudo = (data) => api.post('/conteudos', data);
export const updateConteudo = (id, data) => api.put(`/conteudos/${id}`, data);
export const deleteConteudo = (id) => api.delete(`/conteudos/${id}`);
