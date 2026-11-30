# Desvio

**Pequenas descobertas pelo Litoral Norte.** Guia pessoal com 12 lugares editoriais e 92 registros abertos OSM em Caraguatatuba, São Sebastião, Ubatuba e Ilhabela, com curadoria, favoritos, roteiro e passaporte de visitas. Aplicativo original em React Native, Expo SDK 58, TypeScript e Expo Router; experiência web editorial e recursos móveis próprios.

[![Verificar Desvio](https://github.com/EznRB/desvio-lugares/actions/workflows/ci.yml/badge.svg)](https://github.com/EznRB/desvio-lugares/actions/workflows/ci.yml)

**Acesso rápido:** [Aplicação](https://desvio-lugares.vercel.app) · [Catálogo e IA](https://desvio-lugares.vercel.app/catalog) · [PDF dos quatro pilares](docs/ENTREGA.pdf) · [Guia de entrega](ENTREGA.md) · [Auditoria dos requisitos](docs/AUDITORIA-REQUISITOS-2026-11-29.md)

**Entrega — enunciado atualizado:** 30/11, às 23h59. Enviar o link do repositório e o PDF dos quatro pilares. [Arquivos e checklist](ENTREGA.md).

> **Situação acadêmica:** implementação e verificações técnicas documentadas. Autoria individual declarada abaixo. Identificação acadêmica preenchida. Validação em aparelho físico e confirmação do formato individual com o professor ainda estão pendentes. A demonstração web não substitui a avaliação no Expo Go.

## Executar

Requer Node.js 24, npm e Expo Go compatível com SDK 58 (ou development build compatível).

```sh
git clone https://github.com/EznRB/desvio-lugares.git
cd desvio-lugares
npm ci
npx expo start
```

Leia o QR do Metro no Expo Go compatível, com computador e aparelho na mesma rede. Para a versão web, pressione `w` no terminal ou execute `npm run web`. No Windows, `./iniciar.ps1` oferece o iniciador do projeto. Verifique a versão do Expo Go em [expo.dev/go](https://expo.dev/go); exportar um bundle não gera APK nem comprova hardware.

```sh
npm test
npm run typecheck
npm run lint
npx expo-doctor
npx expo export --platform web
npm run preview
```

A prévia local serve o bundle web exportado. Resultados efetivamente executados estão em [VERIFICACAO.md](docs/VERIFICACAO.md); os comandos acima não são declaração de aprovação.

## O que fazer no app

1. Escolher cidade e explorar a curadoria ou abrir o catálogo virtualizado em `/catalog`, com 104 documentos regionais (12 editoriais + 92 OSM); buscar nome/bairro/cidade e combinar categoria (incluindo Praias) com entrada gratuita.
2. Abrir detalhes, endereço, história e fonte oficial. Tempos são estimativas editoriais; preços/programação precisam de confirmação no local oficial.
3. Guardar favoritos e recuperá-los ao reabrir.
4. Montar roteiro de até seis paradas, alterar ordem e abrir trajeto de carro no Google Maps, observando o aviso de travessia por balsa para Ilhabela. A interface mostra duração estimada de visita; não apresenta distância do roteiro como percurso viário.
5. Registrar visita manual e nota de até 280 caracteres no passaporte. No mobile, usar GPS e câmera conforme permissões; uma visita manual não simula comprovação GPS.

## Galeria e publicação

Capturas reais produzidas pelo QA de navegador; podem ser substituídas pela versão final durante a revisão. Captura web com viewport mobile não comprova execução no Expo Go.

![Desktop - captura de navegador](docs/screenshots/desktop.png)
![Catálogo desktop](docs/screenshots/desktop-catalog.png)
![Mobile - captura de navegador](docs/screenshots/mobile.png)

[Seletor de cidades no mobile](docs/screenshots/mobile-cities.png). A galeria atual possui cinco capturas reais; consulte também os demais arquivos em docs/screenshots.
![Catálogo mobile](docs/screenshots/mobile-catalog.png)

**Publicado:** [Abrir Desvio](https://desvio-lugares.vercel.app) · [GitHub EznRB/desvio-lugares](https://github.com/EznRB/desvio-lugares). A atualização do catálogo passou em 44 cenários anteriores e 12 novos de navegador, além da inferência real com IA. Evidências e limites em [VERIFICACAO.md](docs/VERIFICACAO.md).

## Arquitetura e dependências

`src/data/coastal-places.ts` concentra a curadoria regional; `src/data/places.ts` mantém o catálogo consolidado e o acervo anterior; `src/domain.ts`, regras puras; `src/store.tsx`, contexto/hook e fila de persistência; `src/app`, navegação Expo Router; componentes de mapa variam por plataforma; `src/native.ts` integra permissões e hardware.

Base: Expo, React, React Native, TypeScript. Navegação: Expo Router, linking, screens e safe-area-context. Dados locais: AsyncStorage. Mobile: expo-location, expo-image-picker, expo-file-system e expo-haptics. Web: react-native-web, react-dom e Leaflet com OpenStreetMap. Visual: Cormorant Garamond, DM Sans, expo-font, lucide-react-native e SVG. Qualidade: ESLint, expo-doctor, runner Node e playwright-core. Versões em package.json/package-lock.json.

Não há autenticação nem banco de dados pessoais: o uso é individual e favoritos, roteiro e passaporte ficam no aparelho/navegador. A API pública `GET /api/places` entrega apenas o snapshot de lugares, em leitura, com filtros `city`, `q` e `limit`. Desinstalar ou limpar armazenamento pode perder favoritos, roteiro, notas e fotos. AsyncStorage não é armazenamento criptografado. Assets nativos são empacotados; na web a abertura inicial exige rede, mapas externos dependem de conexão e não há garantia de hard reload offline sem service worker. Não há sincronização de dados pessoais, compartilhamento público do passaporte ou diagnóstico por IA.

## Imagens e fontes

A fotografia de abertura regional é Jabaquara, Ilhabela (`assets/coast/ilhabela-jabaquara.jpg`), por RafaelBorgesMundim, CC BY-SA 4.0. As novas fotos ficam em `assets/coast`, com dados de crédito em `src/data/coastal-photos.ts` e [CREDITOS-LITORAL.md](docs/CREDITOS-LITORAL.md). Onze imagens representam o lugar exato; a de Mococa é contextual de Caraguatatuba e deve manter legenda explícita. Registros de arquivo não garantem aparência atual. Fontes editoriais em [FONTES-LITORAL.md](docs/FONTES-LITORAL.md).

O catálogo anterior de São Paulo permanece acessível por links, favoritos, roteiros e passaporte existentes, como acervo fora da descoberta regional. Créditos desse acervo continuam em CREDITOS-FOTOS.md. Pinos são aproximados, não acessos GPS precisos. Não há dados em tempo real de horários, preços, filas de balsa ou balneabilidade.

**Registro histórico da versão regional anterior:** produção HTTPS e 44 verificações E2E remotas aprovadas, sem erros de página. CI aprovada com instalação limpa, nove testes, TypeScript, lint, Expo Doctor e exportações Android/web. Evidências e identificação da versão em [VERIFICACAO.md](docs/VERIFICACAO.md). Hardware físico continua pendente.

## Avaliação e autoria

[Quatro pilares e matriz de entrega](docs/ENTREGA.md) · [PDF](docs/ENTREGA.pdf) · [QA mobile](docs/VALIDACAO-MOBILE.md).

| Autor e responsável acadêmico | Matrícula (RGM) | GitHub | Desenvolvimento |
| --- | --- | --- | --- |
| Enzo Marcelo Ribeiro Fermiano | 43362681 | [EznRB](https://github.com/EznRB) | Projeto individual com assistência de IA |

**Professor:** Luan Dantas — [luanhsd](https://github.com/luanhsd). Repositório público, acessível sem convite.

O autor informou desenvolvimento individual com assistência de IA. A IA é ferramenta, não integrante acadêmico; a responsabilidade por revisar, compreender e demonstrar o código é do aluno. A camada mobile foi concebida para este projeto, sem reaproveitar a do Arena. O enunciado pede grupo: confirmar a aceitação do formato individual. Antes de enviar, executar QA físico e confirmar o formato individual.

## Catálogo aberto e busca semântica - 29/11/2026

O snapshot OSM contém 92 registros: Caraguatatuba 11, São Sebastião 18, Ubatuba 41 e Ilhabela 22. São dados comunitários, não confirmação de acesso autorizado, gratuidade, segurança ou condições atuais. Atribuição: © OpenStreetMap contributors, ODbL 1.0. Critérios, fontes e atualização em [DADOS-ABERTOS.md](docs/DADOS-ABERTOS.md).

```sh
npm run sync:places
npm run index:ai
```

A sincronização é uma tarefa editorial ocasional via Overpass e validação municipal IBGE; não ocorre a cada visita. Depois de alterar o catálogo, regenerar o índice semântico. `public/ai/index.json` contém embeddings reais de 104 documentos, incluindo a curadoria e o snapshot. Não são respostas geradas ou dados turísticos inventados.

A busca com IA funciona **somente no navegador**, por significado, com Web Worker/WASM e Transformers.js 3.8.1. Usa `Xenova/paraphrase-multilingual-MiniLM-L12-v2`, Apache-2.0, revisão fixada `2c4055b12046f11709e9df2c122e59ffbdc2f900`. O primeiro uso baixa aproximadamente 150 MB; requer rede, memória e suporte do navegador. O cache pode ser removido pelo navegador. A inferência da consulta é local; arquivos do modelo vêm de terceiros. Não enviar informações pessoais na busca.

No Expo Go permanecem catálogo/cache e busca textual; a opção de IA aponta para a experiência web, sem afirmar inferência nativa. Similaridade semântica não valida horário, balneabilidade, acesso ou segurança. Falha de download/modelo não transforma busca textual em IA simulada. O estado dos testes finais e implantação desta evolução deve ser consultado em VERIFICACAO.md; a aprovação histórica de 44 casos não é evidência automática desta versão. Autoria individual identificada; Confirmação do formato individual e QA físico continuam pendentes.
