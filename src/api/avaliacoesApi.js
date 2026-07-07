import API from './axios';

export const getAvaliacoes = (cursoId) => {
  return API.get(`/avaliacoes/curso/${cursoId}`);
};

export const createAvaliacao = (avaliacao) => {
  return API.post('/avaliacoes', avaliacao);
};
