import API from './axios';

export const getProgresso = (aprendizId) => {
  return API.get(`/progresso/${aprendizId}`);
};

export const updateProgresso = (aprendizId, conteudoId, concluido) => {
  return API.post('/progresso', { aprendizId, conteudoId, concluido });
};
