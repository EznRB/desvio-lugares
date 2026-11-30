# Auditoria dos requisitos — Desvio — 29/11/2026

> **Atualização de 30/11/2026:** o novo enunciado antecipa a entrega para **30/11, às 23h59**. A data 07/12 mencionada na auditoria original abaixo está superada. A nova versão mantém GitHub + PDF, teste físico e exigência de trabalho em grupo. Código e documentação técnica têm evidências de verificação; teste físico e aceitação da autoria individual continuam sem comprovação. A publicação dos arquivos não equivale à submissão ao professor.


## Escopo e interpretação

Fonte: attachment `Texto colado.txt` fornecido pelo professor (seções 1–9), ignorando espaços em branco. Inspeção da base **96e307b29dc9ddacfb9763d71a9cad14bedf8a73**, anterior às alterações de API/IA de 29/11. Este documento não certifica alterações posteriores, produção atual, autoria, domínio do código pelos alunos ou hardware. Referências `arquivo:linha` são dessa base.

Estados: **implementado** = evidência verificável na base; **parcial** = parte existe, mas falta evidência/complemento; **pendente** = entrega explicitamente incompleta; **não verificável** = depende de fatos externos ou validação ainda não observada. Exemplos de recursos nativos e de desafios no enunciado são alternativas, não obrigação de implementar todos. IA é autorizada; API remota/IA no produto não são exigências autônomas do texto do professor. A frente de APIs/banco na matriz de papéis deve ser descrita conforme trabalho realmente executado.

## Matriz integral

| ID / requisito do enunciado | Estado | Evidência e limite / ação necessária |
| --- | --- | --- |
| 1 — Aplicativo mobile completo e funcional | Parcial | Fluxos descritos em README.md:28; execução física completa ainda não comprovada (docs/VALIDACAO-MOBILE.md:3). |
| 1 — Concepção, arquitetura e implementação | Implementado | README.md:3,51; docs/ENTREGA.md:15,54. Não comprova quem concebeu ou executou cada parte. |
| 1/2 — Trabalho em equipe | Não verificável | README.md:69 e docs/ENTREGA.md:33 têm somente campos a preencher. Não presumir squad a partir de uma conta Git. |
| 2 — Distribuição clara de responsabilidades UI/UX, frontend, dados/hooks e QA/docs | Pendente | docs/ENTREGA.md:42–52 contém proposta sem responsáveis reais. Vincular nomes a entregas/PRs concretos. |
| 2 — Repositório GitHub compartilhado | Parcial | Remote local aponta para EznRB/desvio-lugares; README.md:47. Acesso dos demais integrantes não foi verificado. |
| 2 — Participação equilibrada rastreada por commits | Pendente | `git shortlog -sne HEAD`: quatro commits, um autor (Enzo Ribeiro). Sem comprovação de equilíbrio; não reescrever autoria nem fabricar commits. |
| 3.1 — Tema livre/interdisciplinar | Implementado | Guia regional pessoal definido em README.md:3 e docs/ENTREGA.md:19. Reaproveitar tema é opcional. |
| 3.2 — Camada mobile criada do zero nesta disciplina, sem app anterior reutilizado | Não verificável | Declaração em README.md:76 e docs/ENTREGA.md:27. Código é React Native próprio, mas proveniência e período acadêmico exigem confirmação dos alunos. |
| 4 — Versão web não ser wrapper/mera réplica reduzida | Implementado | src/app/_layout.tsx:20 usa Stack nativa, não WebView; src/native.ts:7,31 restringe GPS/câmera ao celular. Web possui mapa próprio por plataforma (README.md:51,55). |
| 4 — Funcionalidades móveis exclusivas que justifiquem instalação | Parcial | GPS, câmera/foto e haptics implementados em src/native.ts:3,30,58; acionamento em src/app/place/[id].tsx:29. Funcionamento real pendente. |
| 4 — Câmera/leitura óptica (exemplo) | Parcial | Captura via expo-image-picker em src/native.ts:30; foto copiada para área documental. Scanner QR não integra o produto nem é necessário por ser exemplo. Falta aparelho. |
| 4 — Geolocalização/proximidade/mapas (exemplo) | Parcial | src/native.ts:3; src/domain.ts:87 calcula distância; src/app/place/[id].tsx:36–46 aplica 250m. Pinos aproximados e teste físico pendente. |
| 4 — Biometria (exemplo) | Implementado | Não adotada; alternativa, não requisito cumulativo. Não alegar que existe. |
| 4 — Notificações (exemplo) | Implementado | Não adotadas; alternativa, não requisito cumulativo. Não alegar que existem. |
| 4 — Feedback háptico (exemplo) | Parcial | src/native.ts:58 chama expo-haptics com falha opcional tratada. Percepção física não verificada. |
| 4 — Offline/cache/local (exemplo) | Parcial | src/store.tsx:25,46 hidrata/serializa AsyncStorage; catálogo/assets locais. docs/VERIFICACAO.md:23–25 registra testes web anteriores. Nativo offline pendente; mapas externos e hard reload web não garantidos (README.md:55). |
| 4 — Ergonomia mobile, gestos/Drawer/Tabs (exemplos) | Parcial | src/components/ui.tsx:67 fornece safe-area, navegação inferior em tela pequena e layout responsivo. São links inferiores próprios, não navigator Tabs/Drawer; gestos não demonstrados. Testar aparelho/leitor/fonte ampliada. |
| 5 — Uso de IA permitido e responsabilidade da equipe | Implementado | README.md:76 e docs/ENTREGA.md:13,87 declaram apoio e responsabilidade. Não confundir IA de desenvolvimento com funcionalidade obrigatória no app. |
| 5 — Compreender cada função, hook e componente | Não verificável | Exige demonstração oral e revisão real dos integrantes; documentação não comprova conhecimento. |
| 5 — Compatibilidade RN, sem bugs de renderização | Parcial | package.json:19 usa módulos RN/Expo; typecheck/lint atuais aprovados. Sem execução física nesta auditoria; não prometer ausência de crashes. |
| 6 — Prazo 07/12 às 23h59 e dois itens indispensáveis | Pendente | docs/ENTREGA.md:130 menciona prazo; submissão efetiva do link e PDF não comprovada. Confirmar ano/turma. |
| 6.1 — Repositório público ou acesso concedido ao professor | Parcial | README.md:47 fornece URL e documentação relata publicação. Nesta auditoria sem consulta remota de permissões/visibilidade. Confirmar acesso sem login ou conta do professor. |
| 6.1 — Código completo RN com Expo | Implementado | package.json:5,24,38; src/app/_layout.tsx:1 e código src versionado. |
| 6.1 — .gitignore adequado; sem node_modules/.expo versionados | Implementado | .gitignore:1–15 exclui dependências, Expo, builds, logs e segredos. `git ls-files node_modules .expo` retornou vazio. |
| 6.1 — README título/proposta de valor | Implementado | README.md:1–3. |
| 6.1 — Galeria imagens/GIFs principais telas funcionando | Implementado | README.md:36–45 liga cinco capturas reais de navegador presentes em docs/screenshots; modalidade web claramente indicada. Capturas físicas ainda faltam para comprovar mobile. |
| 6.1 — Passo a passo local incluindo npx expo start | Implementado | README.md:5–26: Node24, npm ci, web, celular, mesma rede, comandos QA. Clone limpo/aparelho é pendência física. |
| 6.1 — Lista de dependências e módulos | Implementado | README.md:49–55; package.json:19–49 e lock versionado. |
| 6.1 — Nomes completos e links GitHub de toda squad | Pendente | README.md:69–74 contém quatro placeholders. |
| 6.1 — Histórico consistente de evolução contínua da equipe | Parcial | Quatro commits em 13/11/2026: implementação inicial, publicação/documentação, especialização regional e atualização documental. Evolução existe; colaboração contínua e balanceada não comprovada. |
| 6.2 — Arquivo PDF entregue | Parcial | docs/ENTREGA.pdf existe (18.478 bytes). Conteúdo/layout do binário não confirmado nesta auditoria: Python disponível não contém fitz/pypdf. Markdown não substitui verificação do PDF final. |
| 6.2/7.1 — Pilar Motivação: contexto e problema real | Implementado | docs/ENTREGA.md:17–21: descoberta e planejamento regional, com hipótese de persona identificada como ilustrativa. Não há pesquisa de usuários comprovada. |
| 7.1 — Público-alvo/persona | Implementado | docs/ENTREGA.md:19–21 identifica estudantes/moradores e persona, sem inventar entrevista. |
| 7.1 — Valor agregado e motivo para existir no mobile | Implementado | docs/ENTREGA.md:23–27 descreve fluxo pessoal, câmera, GPS e haptics durante passeio; impacto quantitativo não alegado. |
| 6.2/7.2 — Pilar Grupo: nome, matrícula e GitHub de cada aluno | Pendente | docs/ENTREGA.md:31–40 possui placeholders; preencher PDF também. |
| 7.2 — Matriz RACI/responsabilidades reais | Pendente | docs/ENTREGA.md:42–52 é proposta não atribuída; precisa responsáveis reais e trabalho executado (RACI literal é uma opção de apresentação). |
| 7.2 — Gestão da squad e organização das etapas | Pendente | docs/ENTREGA.md:52 pede relato real de datas, ferramenta, decisões, commits/PRs. |
| 6.2/7.3 — Pilar Desafios: principais obstáculos técnicos | Implementado | docs/ENTREGA.md:56–65 relata referência TextInput SDK58, plugins inválidos, CSS Leaflet e nota antiga em operação assíncrona. |
| 7.3 — Investigação, correção e reteste dos bugs | Parcial | docs/ENTREGA.md:58–65 dá decisões concretas; docs/VERIFICACAO.md:7–16 registra gates. Vincular cada incidente a reprodução/log/commit/reteste; tabela docs/ENTREGA.md:78 ainda modelo vazio. |
| 7.3 — Navegação, estado/hooks, APIs/assincronia e hardware como dificuldades possíveis | Implementado | São exemplos, não obrigação de inventar um bug de cada categoria. docs/ENTREGA.md:67–76 distingue prevenção de obstáculo real; hardware segue pendente. |
| 6.2/7.4 — Benchmark: 1 ou 2 apps correlatos nas lojas | Implementado | docs/ENTREGA.md:93–99 identifica Google Maps e Atlas Obscura, com links Google Play/páginas oficiais e data declarada. Não revalidado remotamente em 29/11. |
| 7.4 — Pontos positivos dos concorrentes | Implementado | docs/ENTREGA.md:95–106 compara amplitude/navegação e descoberta/listas/histórias. |
| 7.4 — Críticas reais dos usuários | Parcial | docs/ENTREGA.md:110–114 registra duas avaliações Atlas com autor/data/resposta e ressalvas; críticas específicas Maps ausentes. Pelo mínimo de um app há análise; completar comparação simétrica e guardar evidência das reviews antes da apresentação. Fontes não autenticadas novamente nesta auditoria. |
| 7.4 — Proposta única/diferencial competitivo | Implementado | docs/ENTREGA.md:116–118: fluxo pessoal regional em português, passaporte local e captura móvel. Não declara superioridade geral sem evidência. |
| 8.1 — Funcionalidade/usabilidade mobile (30%) | Parcial | Fluxos implementados e QA web registrado; docs/VALIDACAO-MOBILE.md:3,9–23 não comprova Expo Go sem crash, fluidez e ergonomia reais. |
| 8.2 — Código modular/hooks (25%) | Implementado | src/domain.ts, src/store.tsx:19–25,71, src/native.ts e componentes separados; useState/useEffect/useData e escrita serializada. Testes/typecheck/lint atuais aprovados. |
| 8.2 — Listas longas via FlatList | Parcial | src/app/index.tsx:405 usa FlatList, mas scrollEnabled=false dentro de ScrollView em src/components/ui.tsx:83. Com 12 itens é funcional, porém não demonstra virtualização efetiva de lista longa; salvos/passaporte usam map. |
| 8.2 — Ausência de texto fora de Text | Parcial | Trechos JSX inspecionados usam Text para conteúdo; lint/typecheck não garantem esta regra RN. Nenhuma ocorrência concreta detectada; confirmar navegação completa em Expo Go, sem certificar ausência global por inspeção parcial. |
| 8.3 — Documento quatro pilares (20%) | Parcial | Markdown cobre estrutura e motivação/desafios/benchmark; grupo pendente e PDF binário não revalidado. |
| 8.4 — Presença e funcionamento real dos nativos (15%) | Parcial | Integrações existentes; ausência de QA físico impede marcar funcionamento real como atendido. Não é necessário adicionar biometria/notificações se GPS/câmera/haptics justificarem diferencial. |
| 8.5 — GitHub/README (10%) | Parcial | README, prints, comandos e ignore existentes; equipe/participação/acesso atual pendentes de confirmação. |
| 9 — Checklist repositório acessível | Parcial | URL em README.md:47; confirmar acesso atual antes de submissão. |
| 9 — npx expo start sem erros | Não verificável | Scripts/dependências presentes; esta rodada executou testes/types/lint, não Metro nem Expo Go. Gates anteriores não são reteste atual de inicialização. |
| 9 — Teste em dispositivo físico via Expo Go | Pendente | docs/VALIDACAO-MOBILE.md:3,31–38 declara pendente. |
| 9 — Todas telas/retornos funcionais | Parcial | Stack/links e QA web anterior docs/VERIFICACAO.md:18–26. Confirmar celular e cenários de permissão/erro/retorno. |
| 9 — Nativos obrigatórios implementados em app com web | Parcial | Implementação GPS/câmera/haptics existe, mas exige evidências reais de funcionamento. |
| 9 — README instruções/imagens | Implementado | README.md:5–45. |
| 9 — PDF contempla quatro pilares | Parcial | Markdown contempla os títulos; PDF existe, mas não revalidado visualmente/textualmente aqui e Grupo continua incompleto. |
| 9 — Todos integrantes com commits | Pendente | Apenas um autor na base; nomes finais da squad também desconhecidos. |

## Verificações atuais e rastreabilidade

Node **v24.22.2**, via PATH indicado pela coordenação. Comandos executados uma vez na base acima; nenhuma fonte/dependência/configuração foi alterada por esta auditoria.

| Comando | Exit code | Resultado | Log integral local |
| --- | --- | --- | --- |
| npm test | 0 | 9 testes; 9 aprovados, 0 falhas | logs/auditoria-2026-11-29-test.log |
| npm run typecheck | 0 | Sem erros | logs/auditoria-2026-11-29-typecheck.log |
| npm run lint | 0 | Sem diagnósticos | logs/auditoria-2026-11-29-lint.log |

Logs são ignorados no Git, conforme política existente. Não foram repetidos Doctor, exportações, E2E, acesso remoto ou QA físico; docs/VERIFICACAO.md:3 identifica a evidência anterior do commit regional 086b6bd. A tentativa de extração PDF falhou por ausência de módulos Python fitz/pypdf; não confundir presença do arquivo ou Markdown de origem com validação do PDF. Não foi instalada dependência apenas para este gate: a revisão final do PDF permanece explícita.

## Bloqueios para submissão acadêmica

1. Preencher nomes, matrículas, GitHub e papéis reais em README, documento e PDF; registrar organização real da squad e contribuições honestas no repositório.
2. Executar e documentar Expo Go em aparelho físico: sem crash, retorno, GPS perto/longe/recusa, câmera/cancelamento/recusa, foto após reinício, haptics e persistência/offline. Registrar modelo, sistema, commit, responsável e evidências; não usar screenshots web como prova física.
3. Revisar/regenerar e abrir o PDF final, cobrindo quatro pilares com equipe completa e benchmark rastreável. Nenhuma afirmação de autoria, pesquisa ou hardware deve ser criada sem fatos.
4. Confirmar acesso do professor ao GitHub, entrega dos dois itens e prazo; demonstrar domínio do código. API/IA futura exige atualizar README/documento e revalidar a versão final, não copiar os passes desta base.
5. Para atender integralmente o critério técnico de listas longas, adequar virtualização ou justificar o catálogo pequeno e a implementação atual; a presença nominal de FlatList não comprova escalabilidade.

Não atribuir nota estimada: 100 pontos são pesos de avaliação do professor, não porcentagem demonstrada por esta auditoria.

## Adendo após implementação de dados abertos e IA

A auditoria acima registra a base anterior. Nesta atualização, `/catalog` usa uma FlatList com rolagem própria e janela limitada: o teste de navegador confirmou montagem parcial e troca dos itens ao rolar. A pendência técnica de virtualização foi corrigida.

Foram importados 92 registros públicos OSM, limitados aos municípios por polígonos IBGE: Caraguatatuba11, São Sebastião18, Ubatuba41, Ilhabela22. Com os12 editoriais, a exploração reúne104 lugares. Dados comunitários exibem origem e condições desconhecidas, sem fotos/preços/horários inventados. API de leitura `/api/places`, cache validado, migração dos salvos e busca semântica MiniLM/Transformers.js foram implementados. IA executa somente no navegador; Expo Go mantém catálogo e busca textual, com link para a busca IA web.

Verificação desta atualização: 26 testes unitários aprovados; TypeScript e lint sem erros; exportações web/Android geradas;44 cenários anteriores de navegador e12 cenários novos de catálogo/API aprovados. Inferência real no navegador verificada com consultas em português e restrição dos IDs à cidade. Logs integrais locais `logs/final-*` e `logs/catalog-e2e.json`. Exportar Android não comprova uso em aparelho físico.

README, referências, documento dos quatro pilares e PDF foram atualizados; PDF final de7 páginas renderizado e inspecionado. Isso supera a limitação de leitura do PDF registrada na auditoria inicial, mas a equipe real continua incompleta. Permanecem pendentes nomes/matrículas/papéis reais, contribuições autênticas de todos, teste físico no Expo Go e conferência final da submissão pelo grupo.


## Esclarecimento de autoria — 30/11/2026

O autor informou desenvolvimento individual com assistência de IA: **Enzo Marcelo Ribeiro Fermiano**, GitHub https://github.com/EznRB. Professor informado: GitHub https://github.com/luanhsd (perfil Luan Dantas). README, documento dos quatro pilares e guia de entrega foram ajustados à autoria individual; IA é ferramenta de apoio, não integrante acadêmico. As referências anteriores a integrantes ausentes descrevem a auditoria inicial. O enunciado exige grupo: confirmar aceitação do formato individual com o professor. RGM informado pelo autor: **43362681**. Validação física e aceitação do formato individual continuam pendentes; o histórico de commits não foi reatribuído.
