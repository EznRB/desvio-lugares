# Catálogo público do Litoral Norte

O snapshot `src/data/open-places.json` deriva do OpenStreetMap, consultado manualmente via Overpass API. É uma base comunitária sujeita a omissões e erros, sem promessa de visitação autorizada, gratuidade, abertura, segurança ou balneabilidade. O IBGE fornece os identificadores e polígonos municipais usados na validação espacial; a geometria não é redistribuída no snapshot.

Snapshot inicial coletado em **29/11/2026 às 19:28:23 UTC**, pela instância VK Maps: **92 registros** (80 praias, nove museus e três locais históricos), todos com IDs únicos e links OSM canônicos. Distribuição: Caraguatatuba 11, São Sebastião 18, Ubatuba 41, Ilhabela 22. Esses números refletem o recorte validado, sem alegação de cobertura completa. As instâncias principais da Alemanha e Private.coffee expiraram nesta sessão; o fallback VK Maps devolveu o resultado completo. Sete testes locais passaram, incluindo geometria, resposta incompleta, acesso restrito, namespaces, duplicatas e limite por cidade.

## Executar

Com Node moderno, na raiz do projeto: `node scripts/sync-open-places.mjs`. O comando npm correspondente pode apontar para esse script. Não requer conta, chave ou serviço pago. Não execute a cada visita de usuário nem durante a navegação: o aplicativo deve consumir o arquivo local. Faça atualizações editoriais ocasionais, respeitando a infraestrutura pública compartilhada e as respostas de limite de uso.

A execução consulta primeiro identidade e malha dos quatro municípios no IBGE e depois uma consulta temática ao Overpass. Há no máximo duas tentativas Overpass, uma por endpoint: `maps.mail.ru/osm/tools/overpass/api/interpreter` (VK Maps) e `overpass.private.coffee`. Ambos constam na lista pública da comunidade OSM; o segundo também é documentado pelo seu operador. Timeout de 30 segundos por chamada IBGE e 60 segundos por tentativa Overpass; a consulta declara limite de execução de 45 segundos. Erros HTTP, JSON inválido, resposta incompleta ou ausência de qualquer cidade fazem a execução terminar com código diferente de zero. Um arquivo temporário exclusivo é renomeado somente depois da validação: uma falha anterior preserva o snapshot existente.

## Seleção e integridade

- Municípios: Caraguatatuba `3510500`, São Sebastião `3550704`, Ubatuba `3555406`, Ilhabela `3520400`. Identidade, nome e UF `SP` são conferidos na API oficial; o código `3509908` pertence a Cananéia e não é usado.
- A consulta usa áreas administrativas municipais com a etiqueta OSM `IBGE:GEOCODIGO`, restritas à área `BR-SP`. Não busca somente por nome. Um pino precisa pertencer estritamente a exatamente um polígono IBGE das quatro cidades; buracos e pontos sobre limites são excluídos. Polígonos insulares são aceitos. Divergências costeiras entre OSM e IBGE podem excluir praias, por isso a base não é um inventário completo.
- Entram praias nomeadas (`natural=beach`), museus (`tourism=museum`) e uma lista explícita de tipos históricos. Não entram cemitérios, memoriais genéricos, pessoas, clínicas, escritórios, lojas, edifícios residenciais identificados ou locais com acesso explicitamente privado/restrito. Ausência de restrição no OSM não comprova acesso público: conferir antes de visitar.
- Nós usam sua coordenada; vias e relações usam o centro fornecido pelo Overpass, que pode não coincidir com uma entrada. Não é uma indicação para sair de trilha ou entrar em propriedade.
- IDs preservam o namespace OSM: `osm-node-123`, `osm-way-123`, `osm-relation-123`. Um mesmo número de nó e via não representa necessariamente a mesma feição. Repetições por ID são removidas; representações com mesmo nome normalizado, categoria e cidade são unificadas somente se seus centros estão a aproximadamente 35 metros. Locais homônimos distantes permanecem separados.
- Limite de 50 registros por cidade, 200 no total, com ordenação por nome. Nenhum horário, preço, telefone pessoal, fotografia ou avaliação é acrescentado. Endereço só vem de etiquetas `addr:*` selecionadas. `generatedAt` informa a coleta, sem afirmar a data de atualização de cada feição.

## Licença e atribuição

Os dados OSM são distribuídos sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Ao mostrar ou distribuir esta base, mantenha **© OpenStreetMap contributors**, com link para [copyright e licença](https://www.openstreetmap.org/copyright), e o link ODbL. Preserve a base derivada e seus termos de compartilhamento quando distribuída. A licença da base não licencia automaticamente fotografias ou outros conteúdos ligados aos lugares. A interface deve apresentar a atribuição de forma acessível junto da exploração dos dados e mantê-la em exportações.

## Fontes técnicas primárias

- [Overpass: filtro por área, ambiguidades e funcionamento](https://dev.overpass-api.de/overpass-doc/en/full_data/area.html).
- [Overpass: infraestrutura compartilhada, timeout e limites](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html).
- [Instância Private.coffee: endpoint e termos do operador](https://osm.hpi.de/overpass/).
- [Lista de instâncias públicas, incluindo VK Maps](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances).
- [Etiqueta oficial da comunidade OSM para código IBGE](https://wiki.openstreetmap.org/wiki/Key:IBGE:GEOCODIGO).
- [IBGE: API de localidades](https://servicodados.ibge.gov.br/api/docs/localidades) e [API de malhas](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3).
- [IBGE: Caraguatatuba](https://www.ibge.gov.br/cidades-e-estados/sp/caraguatatuba.html).
- [OpenStreetMap: licença](https://www.openstreetmap.org/copyright) e [diretrizes de atribuição da OSM Foundation](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines).

Os serviços são públicos e não exigem chave para esse uso pontual; disponibilidade e cotas não são garantidas. A API de edição principal do OpenStreetMap e o Nominatim não são usados para extrair este catálogo.
