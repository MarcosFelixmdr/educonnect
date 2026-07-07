# 🎨 EduConnect Frontend — Documentação do Front-end

Esta é a documentação detalhada das páginas e telas que constituem a interface do usuário do **EduConnect**, desenvolvida em ReactJS com Vite, detalhando quais endpoints da API backend cada página consome para suas operações.

---

## 🖥️ Lista de Páginas e Consumo de Endpoints

### 1. Dashboard Principal (`/` - `Home.jsx`)
*   **Função:** Página inicial adaptada ao papel do usuário logado (Aprendiz, Educador, Admin). Apresenta atalhos e estatísticas dinâmicas.
*   **Endpoints Consumidos:**
    *   `GET /api/matriculas` — Lista matrículas para exibir lembrete de pendências de aprovação para o Educador, ou cursos em andamento para o Aprendiz.
    *   `GET /api/cursos` — Conta a quantidade total de cursos para o painel de métricas.
    *   `GET /api/usuarios` — Utilizado pelo Administrador para exibir o número de usuários ativos na plataforma.

### 2. Catálogo de Cursos (`/cursos` - `Cursos.jsx`)
*   **Função:** Permite que Aprendizes busquem e solicitem matrícula em cursos. Para Educadores, serve para cadastrar/editar seus cursos. Para o Administrador, funciona como uma tela de moderação para aprovar ou inativar cursos.
*   **Endpoints Consumidos:**
    *   `GET /api/cursos` — Lista todos os cursos do catálogo.
    *   `POST /api/cursos` — Criação de um novo curso (status inicial como `PENDENTE`).
    *   `PUT /api/cursos/{id}` — Edição dos detalhes do curso, ou aprovação de status para `ATIVO` (pelo Admin).
    *   `DELETE /api/cursos/{id}` — Exclusão permanente do curso.
    *   `POST /api/matriculas` — Solicitação de nova matrícula em um curso pelo Aprendiz.

### 3. Detalhes e Conteúdo do Curso (`/cursos/:id` - `CursoDetalhe.jsx`)
*   **Função:** O núcleo da experiência de aprendizado. Restringe conteúdos a alunos não matriculados. Para alunos ativos, disponibiliza videoaulas, progresso individual de conclusão das aulas, campo para deixar avaliação/comentários e a seção da prova obrigatória para emissão de certificado. Para educadores, fornece o construtor do conteúdo e o painel de criação da prova.
*   **Endpoints Consumidos:**
    *   `GET /api/cursos/{id}` — Carrega dados do curso (título, carga horária, educador responsável).
    *   `GET /api/matriculas` — Valida se o aluno atual possui uma matrícula `ATIVA` para liberar acesso ao conteúdo.
    *   `GET /api/conteudos/curso/{id}` — Lista as aulas e conteúdos cadastrados.
    *   `POST /api/conteudos` — Criação de nova aula/tópico (Educador).
    *   `PUT /api/conteudos/{id}` — Edição da aula/tópico (Educador).
    *   `DELETE /api/conteudos/{id}` — Exclusão de aula/tópico (Educador).
    *   `GET /api/progresso/{aprendizId}` — Retorna quais aulas do curso o aluno já concluiu.
    *   `POST /api/progresso/aprendiz/{aprendizId}/conteudo/{conteudoId}?concluido={true/false}` — Salva a marcação de aula concluída/não concluída.
    *   `GET /api/avaliacoes/curso/{id}` — Lista os comentários e notas deixados por alunos.
    *   `POST /api/avaliacoes` — Submete avaliação e feedback estrela (Aprendiz).
    *   `GET /api/provas/curso/{id}` — Busca a prova vinculada ao curso.
    *   `POST /api/provas` — Cria a avaliação (Educador).
    *   `GET /api/questoes/prova/{provaId}` — Carrega as questões cadastradas na avaliação.
    *   `POST /api/questoes` — Adiciona questão de múltipla escolha (Educador).
    *   `PUT /api/questoes/{id}` — Edita questão da prova (Educador).
    *   `DELETE /api/questoes/{id}` — Exclui questão da prova (Educador).
    *   `GET /api/resultados/prova/{provaId}/aprendiz/{aprendizId}` — Verifica se o aluno já fez a prova e se foi aprovado (nota >= 6/10).
    *   `POST /api/resultados/submeter` — Envia as respostas escolhidas pelo aluno para correção (Aprendiz).

### 4. Controle de Matrículas (`/matriculas` - `Matriculas.jsx`)
*   **Função:** Dashboard administrativo para gerenciar pedidos de inscrição de alunos em cursos.
*   **Endpoints Consumidos:**
    *   `GET /api/matriculas` — Obtém todas as matrículas cadastradas.
    *   `PUT /api/matriculas/{id}` — Altera o status da matrícula (para `ATIVA` para aprovar o aluno, ou `CANCELADA`).

### 5. Gerenciamento de Usuários (`/usuarios` - `Usuarios.jsx`)
*   **Função:** Painel reservado para Administradores listarem, editarem, criarem ou removerem contas do sistema.
*   **Endpoints Consumidos:**
    *   `GET /api/usuarios` — Lista todas as contas.
    *   `POST /api/usuarios` — Criação manual de contas.
    *   `PUT /api/usuarios/{id}` — Modificação de cadastro.
    *   `DELETE /api/usuarios/{id}` — Exclusão permanente de conta do sistema.

### 6. Perfil do Usuário (`/perfil` - `Perfil.jsx`)
*   **Função:** Permite que qualquer usuário logado visualize e edite suas informações básicas, adicione sua biografia acadêmica/profissional e realize o upload de foto de perfil em formato Base64.
*   **Endpoints Consumidos:**
    *   `GET /api/usuarios/{id}` — Busca dados atualizados da conta logada.
    *   `PUT /api/usuarios/{id}` — Salva as edições do perfil, inclusive a string Base64 da nova foto de avatar.

### 7. Login (`/login` - `Login.jsx`)
*   **Função:** Tela de autenticação para entrada na plataforma.
*   **Endpoints Consumidos:**
    *   `POST /api/usuarios/login` — Envia email e senha para validação e inicializa a sessão do usuário.

### 8. Cadastro (`/cadastro` - `Cadastro.jsx`)
*   **Função:** Cadastro inicial de novos Aprendizes e Educadores.
*   **Endpoints Consumidos:**
    *   `POST /api/usuarios` — Registra o novo usuário no banco de dados.

### 9. Sobre o Projeto (`/sobre` - `Sobre.jsx`)
*   **Função:** Página institucional explicando o propósito social do EduConnect e seu alinhamento com a ODS 4 da ONU.
*   **Endpoints Consumidos:** Nenhum (conteúdo puramente estático).
