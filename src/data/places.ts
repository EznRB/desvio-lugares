import { coastalPlaces } from "./coastal-places.ts";
import type { Place } from "../domain.ts";
import openSnapshot from "./open-places.json" with { type: "json" };
import { parseOpenCatalog } from "./open-catalog.ts";
export const bundledOpenCatalog = parseOpenCatalog(openSnapshot);

// Durations and map pins are editorial estimates. Confirm opening conditions with each official source.
export const legacyPlaces: Place[] = [
  {
    id: "vila-itororo",
    name: "Vila Itororó",
    category: "arquitetura",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    description:
      "Um conjunto de casas dos anos 1920 transformado em centro cultural. Entre pátios, memória e oficinas, outra camada da Bela Vista aparece.",
    story:
      "O Centro Cultural Vila Itororó ocupa um conjunto de edificações dos anos 1920 na Bela Vista. O lugar reúne patrimônio construído, áreas restauradas e programação cultural municipal. Fotografias históricas ajudam a perceber como as ruas e os acessos mudaram ao redor do conjunto. A visita é um convite para observar essas camadas e conhecer as atividades do espaço, respeitando os limites das áreas abertas ao público. Consulte a programação para combinar o passeio com uma oficina ou encontro.",
    address: "Rua Maestro Cardim, 60 — Bela Vista",
    latitude: -23.5588,
    longitude: -46.6403,
    duration: 60,
    free: true,
    priceLabel: "Entrada gratuita",
    cover: "/assets/places/vila-itororo.jpg",
    tags: ["patrimônio", "pátio", "história"],
    tip: "Entre pelo acesso oficial da Rua Maestro Cardim e permaneça nas áreas liberadas para visitação.",
    source: "https://vilaitororo.prefeitura.sp.gov.br/contato/",
  },
  {
    id: "casa-das-rosas",
    name: "Casa das Rosas",
    category: "cultura",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    description:
      "Um jardim para desacelerar no começo da Paulista. A casa aproxima literatura, exposições e uma pausa entre o verde e a avenida.",
    story:
      "A Casa das Rosas é um espaço dedicado à poesia e à literatura na Avenida Paulista. Sua programação inclui exposições e atividades ligadas à palavra e à criação. O jardim oferece uma forma de conhecer o lugar mesmo em uma passagem breve pela avenida. O acesso ao jardim é livre; a visita ao interior tem regras de ingresso próprias. Planeje a visita pelo site oficial e confira quais ambientes e atividades estarão disponíveis no dia escolhido.",
    address: "Avenida Paulista, 37 — Bela Vista",
    latitude: -23.5714,
    longitude: -46.6445,
    duration: 50,
    free: false,
    priceLabel: "Jardim livre · consulte o museu",
    cover: "/assets/places/casa-das-rosas.jpg",
    tags: ["literatura", "jardim", "Paulista"],
    tip: "O jardim tem acesso livre. Confira ingressos para o interior e regras de fotografia antes de visitar.",
    source: "https://casadasrosas.org.br/visite/",
  },
  {
    id: "parque-burle-marx",
    name: "Parque Burle Marx",
    category: "natureza",
    neighborhood: "Vila Andrade",
    city: "São Paulo",
    description:
      "Uma pausa verde na zona sul. Reserve tempo para caminhar com calma e descobrir o parque pelas áreas de circulação abertas ao público.",
    story:
      "O Parque Burle Marx fica na Vila Andrade e recebe visitantes pela Avenida Dona Helena Pereira de Moraes. É uma possibilidade de pausa ao ar livre na zona sul da cidade, para combinar caminhada e observação do entorno. O canal oficial publica orientações de acesso, contato e realização de atividades. Como as condições de visita podem mudar, confirme as informações antes de sair. Use os caminhos sinalizados e siga as orientações da equipe durante o passeio.",
    address: "Avenida Dona Helena Pereira de Moraes, 200 — Vila Andrade",
    latitude: -23.6325,
    longitude: -46.7222,
    duration: 90,
    free: false,
    priceLabel: "Consulte a programação",
    cover: "/assets/places/parque-burle-marx.jpg",
    tags: ["verde", "caminhada", "jardim"],
    tip: "Confirme as condições de acesso com o parque; estacionamento e atividades podem ter cobrança própria.",
    source: "https://parqueburlemarx.com.br/contato/",
  },
  {
    id: "sesc-pompeia",
    name: "Sesc Pompeia",
    category: "arquitetura",
    neighborhood: "Pompeia",
    city: "São Paulo",
    description:
      "Concreto, convivência e cultura no projeto de Lina Bo Bardi. Um passeio para olhar a arquitetura e encontrar o que acontece entre seus espaços.",
    story:
      "Inaugurado em 1982, o Sesc Pompeia tem projeto arquitetônico de Lina Bo Bardi, com participação de André Vainer e Marcelo Ferraz. A unidade reúne áreas de convivência, exposições, leitura, espetáculos e atividades esportivas. Essa mistura permite conhecer o conjunto por diferentes caminhos, conforme os espaços disponíveis no dia. Consulte a programação e as condições de acesso de cada atividade: espetáculos, serviços e áreas esportivas podem exigir ingresso, credencial ou agendamento. Respeite as áreas restritas da unidade.",
    address: "Rua Clélia, 93 — Pompeia",
    latitude: -23.5265,
    longitude: -46.6808,
    duration: 90,
    free: false,
    priceLabel: "Consulte a programação",
    cover: "/assets/places/sesc-pompeia.jpg",
    tags: ["Lina Bo Bardi", "concreto", "exposições"],
    tip: "Confira a programação e os acessos permitidos; passarelas e espaços esportivos podem ter restrições.",
    source: "https://www.sescsp.org.br/unidades/pompeia/",
  },
  {
    id: "jardim-botanico",
    name: "Jardim Botânico",
    category: "natureza",
    neighborhood: "Água Funda",
    city: "São Paulo",
    description:
      "Jardins, percursos e Mata Atlântica na Água Funda. Um convite para observar de perto o verde e reservar uma manhã para caminhar sem pressa.",
    story:
      "O Jardim Botânico de São Paulo recebe visitantes na Água Funda, em uma reserva de Mata Atlântica. O passeio aproxima jardins e percursos ao ar livre, com oportunidades para observar a vegetação e fazer uma pausa na rotina urbana. A entrada é feita com ingresso, disponível nos canais oficiais. Grupos, visitas educativas e ensaios fotográficos têm condições específicas de agendamento. Confira as orientações antes de sair e mantenha o percurso nas áreas abertas ao público, sem retirar plantas ou alimentar animais.",
    address: "Avenida Miguel Estéfno, 3031 — Água Funda",
    latitude: -23.6394,
    longitude: -46.6282,
    duration: 120,
    free: false,
    priceLabel: "Ingresso · consulte valores",
    cover: "/assets/places/jardim-botanico.jpg",
    tags: ["Mata Atlântica", "jardins", "caminhada"],
    tip: "Compre ou consulte o ingresso oficial e use calçado confortável. Grupos e ensaios exigem consulta prévia.",
    source: "https://jardimbotanico.com.br/faq/",
  },
  {
    id: "museu-lasar-segall",
    name: "Museu Lasar Segall",
    category: "cultura",
    neighborhood: "Vila Mariana",
    city: "São Paulo",
    description:
      "Arte e arquitetura moderna em uma escala acolhedora. O museu guarda a memória de Lasar Segall e abre espaço para exposições e criação.",
    story:
      "O Museu Lasar Segall fica na Rua Berta, na Vila Mariana, e oferece entrada gratuita ao museu. Seu ateliê, projetado em 1932 por Gregori Warchavchik, aproxima o visitante de uma importante expressão da arquitetura moderna brasileira. A instituição oferece exposições e atividades criativas, além da programação do Cine Segall, que tem ingresso separado. Visitas mediadas para grupos precisam de agendamento. Consulte a programação oficial para escolher como explorar o espaço e descobrir suas diferentes propostas culturais.",
    address: "Rua Berta, 111 — Vila Mariana",
    latitude: -23.5993,
    longitude: -46.6314,
    duration: 60,
    free: true,
    priceLabel: "Museu gratuito · cinema à parte",
    cover: "/assets/places/museu-lasar-segall.jpg",
    tags: ["arte", "modernismo", "ateliê"],
    tip: "A entrada do museu é gratuita; sessões do Cine Segall têm condições próprias. Agende visitas de grupo.",
    source:
      "https://www.gov.br/museus/pt-br/museus-ibram/museu-lasar-segall/acesso-a-informacao/perguntas-frequentes-museu-lasar-segall/",
  },
];

// Keep legacy IDs available so existing favorites, routes and visits survive the new focus.
export const places: Place[] = [
  ...new Map(
    [...coastalPlaces, ...bundledOpenCatalog.places, ...legacyPlaces].map(
      (place) => [place.id, place],
    ),
  ).values(),
];
export { coastalPlaces };
