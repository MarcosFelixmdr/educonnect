import api from './axios';

export const getUsuarios = () => api.get('/usuarios');
export const getUsuarioById = (id) => api.get(`/usuarios/${id}`);
export const createUsuario = (data) => api.post('/usuarios', data);
export const updateUsuario = (id, data) => api.put(`/usuarios/${id}`, data);
export const deleteUsuario = (id) => api.delete(`/usuarios/${id}`);
export const loginUsuario = (login, senha) => api.post('/usuarios/login', { login, senha });

export const getConquistasByUsuario = (usuarioId) => api.get(`/conquistas/usuario/${usuarioId}`);

export const uploadArquivo = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};


