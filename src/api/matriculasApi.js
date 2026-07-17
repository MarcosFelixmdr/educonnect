import api from './axios';

export const getMatriculas = () => api.get('/matriculas');
export const getMatriculaById = (id) => api.get(`/matriculas/${id}`);
export const createMatricula = (data) => api.post('/matriculas', data);
export const updateMatricula = (id, data) => api.put(`/matriculas/${id}`, data);
export const deleteMatricula = (id) => api.delete(`/matriculas/${id}`);
export const validarCertificado = (hash) => api.get(`/matriculas/validar/${hash}`);

