# Dados abertos e busca semântica — 29/11/2026

Objetivo: auditar Arena/Desvio com o enunciado e ampliar o Desvio com dados públicos legítimos e IA de código aberto. Auditorias individuais registram requisitos, evidências e limites; não substituir teste físico ou inventar autoria.

Arquitetura: sincronização manual Overpass/limites IBGE → snapshot JSON validado e atribuído ODbL → API pública GET /api/places e catálogo nativo com cache → índice vetorial público → inferência MiniLM multilíngue no navegador, em worker, somente após solicitação. A consulta do usuário fica local. O modelo quantizado exige download inicial (~150MB) e rede/CDN/HuggingFace disponíveis. Expo Go mantém busca textual e link para a IA web; não adicionar módulo nativo incompatível nem fingir inferência em RN.

- [x] Auditar ambos contra todos os requisitos; registrar participantes e hardware como pendentes quando faltam evidências.
- [x] Importar praias e patrimônio das quatro cidades, usando limites IBGE corretos, dados comunitários identificados e snapshots protegidos de falhas de rede.
- [x] Publicar API de consulta somente leitura, validar parâmetros, preservar dados pessoais ao atualizar o catálogo e fornecer cache offline.
- [x] Acrescentar tela com FlatList realmente virtualizada para a base ampliada; sem fotografias, preços, horários ou duração inventados.
- [x] Busca semântica com Transformers.js3.8.1/Apache2 e paraphrase-multilingual-MiniLM-L12-v2/Apache2 em revisão fixa; filtros geográficos determinísticos respeitados, cancelamento/erros explícitos, nenhuma resposta gerada sobre fatos desconhecidos.
- [x] Pré-calcular embeddings reproduzíveis; validar índice/dataset e testar inferência real, API, persistência e filtros. Lint/types/testes/export web/Android conforme alterações.
- [x] Atualizar auditorias/documentação, corrigir deriva documental pequena no Arena, publicar e conferir ambas as entregas.

Sem pagamentos, fontes vazadas ou coleta de dados pessoais. Sem inventar testes de sensores ou contribuições da equipe. Auditoria não promete nota nem aprovação do professor.
