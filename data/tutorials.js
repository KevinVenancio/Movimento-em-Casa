window.MOVIMENTO_DATA = window.MOVIMENTO_DATA || {};

window.MOVIMENTO_DATA.APPROVED_TUTORIALS = [
  {
    exerciseId: "agachamento-cadeira",
    titulo: "Agachamento na Cadeira - Comece agachando assim!",
    canal: "UFG Grupo de Extensão",
    fonte: "https://www.youtube.com/watch?v=qZw8UNyHEuA",
    equipamento: "cadeira",
    impacto: false,
    tempoSegundos: 45,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Vídeo curto (45s), demonstração em ritmo lento por projeto universitário de extensão, sem equipamento pago.",
    substitutoGratuito: "Encostar as costas na parede (cadeirinha curta) se não tiver cadeira firme.",
    statusValidacao: "validado"
  },
  {
    exerciseId: "marcha-estacionaria",
    titulo: "Aquecimento - Marcha Estacionária",
    canal: "Ana Miguel",
    fonte: "https://www.youtube.com/watch?v=Jk7ZUAllDg8",
    equipamento: "nada",
    impacto: false,
    tempoSegundos: 5,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Demonstração direta em loop de 5s sem enrolação, ideal para ver a postura gastando o mínimo de 4G.",
    substitutoGratuito: "Não precisa de equipamento; pode apoiar uma mão na parede se precisar de equilíbrio.",
    statusValidacao: "validado"
  },
  {
    exerciseId: "elevacao-panturrilha",
    titulo: "Elevação de Panturrilha em Pé",
    canal: "Four Fit Academia",
    fonte: "https://www.youtube.com/watch?v=cklp_Xh5V8M",
    equipamento: "degrau",
    impacto: false,
    tempoSegundos: 14,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Vídeo objetivo de 14s com passo a passo escrito na descrição; fácil de replicar no chão ou degrau.",
    substitutoGratuito: "Executar no chão plano apoiando os dedos na parede ou cadeira.",
    statusValidacao: "validado"
  },
  {
    exerciseId: "remada-garrafa-pet",
    titulo: "Remada curvada em casa: maneira correta de fazer usando garrafas de água",
    canal: "Caio Signoretti",
    fonte: "https://www.youtube.com/watch?v=DUd_dBpiA58",
    equipamento: "garrafa_pet",
    impacto: false,
    tempoSegundos: 357,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Explica alinhamento da coluna e uso seguro de garrafa PET com água em casa, áudio limpo.",
    substitutoGratuito: "Contração escapular sem peso, fechando os ombros para trás.",
    statusValidacao: "validado"
  },
  {
    exerciseId: "ponte-gluteos",
    titulo: "Ponte Glúteo — Execução correta para não se machucar",
    canal: "Personal Thais Oliveira",
    fonte: "https://www.youtube.com/watch?v=6jS6aH-78w4",
    equipamento: "nada",
    impacto: false,
    tempoSegundos: 148,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Foco preventivo em postura lombar e ritmo controlado para iniciantes.",
    substitutoGratuito: "Se não puder deitar no chão, contraia os glúteos em pé apoiado na cadeira.",
    statusValidacao: "validado"
  },
  {
    exerciseId: "abducao-faixa-elastica",
    titulo: "Exercícios com elástico para fortalecer a musculatura // Viver Bem",
    canal: "Unimed Fortaleza",
    fonte: "https://www.youtube.com/watch?v=wELAKN2QsOU",
    equipamento: "faixa_elastica",
    impacto: false,
    tempoSegundos: 654,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Conduzido por profissional de Educação Física em ritmo calmo e didático.",
    substitutoGratuito: "Sentado na cadeira, empurre as mãos contra a lateral externa dos joelhos por 15s.",
    statusValidacao: "pendente"
  },
  {
    exerciseId: "alongamento-cadeira-coluna",
    titulo: "Alongamento Sentado na Cadeira | Exercícios para prevenir dor nas costas",
    canal: "Aurélio Alfieri",
    fonte: "https://www.youtube.com/watch?v=ZZvvh38gv8g",
    equipamento: "cadeira",
    impacto: false,
    tempoSegundos: 925,
    legendaOuAudioClaro: true,
    criteriosAprovacao: "Áudio claro, ritmo muito acessível para sedentários e instruções de segurança visíveis.",
    substitutoGratuito: "Alongamento suave em pé com joelhos destravados.",
    statusValidacao: "validado"
  }
];

window.MOVIMENTO_DATA.REJECTED_TUTORIALS = [
  {
    titulo: "Treino HIIT 15 Minutos Seca Tudo em Casa (Exemplo de descarte)",
    fonte: "Busca genérica YouTube (descartado na curadoria)",
    motivoDescarte: "Ritmo inviável para iniciante: transições de 5s com saltos contínuos (alto impacto), inadequado para apartamentos e sedentários."
  },
  {
    titulo: "Treino de Costas Completo em Casa Sem Equipamento (Exemplo de descarte)",
    fonte: "Busca genérica YouTube (descartado na curadoria)",
    motivoDescarte: "Equipamento escondido: o título promete sem equipamento, mas aos 2 min exige barra fixa de porta e colchonete espesso."
  },
  {
    titulo: "Agachamento Livre Avançado com Música Alta (Exemplo de descarte)",
    fonte: "Busca genérica YouTube (descartado na curadoria)",
    motivoDescarte: "Áudio ruim e sem legenda: música eletrônica acima da voz do instrutor impede compreensão com o celular a 1 metro."
  }
];
