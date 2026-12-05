/**
 * Conteúdo inicial do site, extraído do protótipo aprovado (docs/prototipo).
 * Usado pelo seed e como reserva caso uma aba ainda não tenha sido salva.
 * Depois da instalação, tudo é editado pelo configurador.
 */
import type { PageContentMap, Settings } from '@apl/shared';

export const DEFAULT_SETTINGS: Settings = {
  siteName: 'Academia Palmarense de Letras',
  shortName: 'APLE',
  tagline: 'Palmares · Terra dos Poetas',
  seoDescription: 'Academia Palmarense de Letras — Palmares, Pernambuco. Terra dos Poetas.',
  logoId: null,
  motto: ['Respeito', 'Amor', 'Harmonia'],
  email: 'academiapalmarensedeletras@gmail.com',
  city: 'Palmares — Pernambuco',
  address: '',
  instagramUrl: 'https://www.instagram.com/academiapalmarensedeletras',
  instagramHandle: '@academiapalmarensedeletras',
  facebookUrl: 'https://www.facebook.com/academiapalmarensedeletras',
  facebookHandle: '/academiapalmarensedeletras',
  youtubeUrl: 'https://www.youtube.com/@academiapalmarensedeletras5602',
  youtubeLabel: 'Sessões e eventos em vídeo',
  blogUrl: '',
  blogLabel: '',
  footerAbout:
    'Entidade cultural sem fins lucrativos dedicada à preservação do patrimônio literário de Palmares e da Mata Sul de Pernambuco.',
  copyright: '© 2026 Academia Palmarense de Letras — APLE. Todos os direitos reservados.',
  footerRight: 'Palmares · Pernambuco · Brasil',
};

export const DEFAULT_PAGES: PageContentMap = {
  inicio: {
    hero: {
      eyebrow: 'Fundada em 9 de maio de 2014',
      title: 'Onde a palavra\nda *Mata Sul*\nse torna memória.',
      lead: 'A Academia Palmarense de Letras preserva e celebra o patrimônio literário de Palmares — a Terra dos Poetas — e das cidades da Mata Sul de Pernambuco.',
      primaryButton: { label: 'Conheça os Acadêmicos →', href: '/academicos' },
      secondaryButton: { label: 'Nossa História', href: '/historico' },
      medallionText: 'ACADEMIA PALMARENSE DE LETRAS ✦ PALMARES ✦ PERNAMBUCO ✦ MMXIV ✦',
    },
    stats: [
      { value: 2014, label: 'Ano de fundação' },
      { value: 40, label: 'Cadeiras efetivas' },
      { value: 25, label: 'Cadeiras de Palmares' },
      { value: 15, label: 'Cadeiras da Mata Sul' },
    ],
    about: {
      eyebrow: 'A Academia',
      title: 'Guardiã do patrimônio literário de Palmares',
      paragraphs:
        'A Academia Palmarense de Letras — APLE — é uma entidade cultural sem fins lucrativos dedicada à preservação do patrimônio imaterial literário de Palmares e da região. Reúne escritores, poetas, cordelistas, historiadores e educadores comprometidos com a palavra escrita.\n\nSeu quadro é formado por quarenta cadeiras efetivas: vinte e cinco destinadas a acadêmicos nascidos ou residentes em Palmares e quinze reservadas a representantes das demais cidades da Mata Sul pernambucana. Cada cadeira homenageia um patrono que contribuiu para a cultura local e regional.',
      quote: 'Palmares, berço de Ascenso Ferreira, continua a dar voz aos seus poetas.',
      buttonLabel: 'Leia o Histórico →',
      imageId: null,
    },
    portal: {
      eyebrow: 'Explore',
      title: 'A Academia em cinco salas',
      subtitle: 'Percorra a memória, os símbolos e as pessoas que fazem a APLE.',
      cards: {
        academicos: 'As 40 cadeiras e seus patronos',
        presidentes: 'Quem conduziu a Academia',
        diretoria: 'Biênio 2026–2028',
        insignias: 'Lema, fardão e comendas',
        historico: 'Da fundação aos dias de hoje',
      },
    },
    news: { eyebrow: 'Notícias', title: 'Acontece na Academia', subtitle: '' },
    books: {
      show: true,
      eyebrow: 'Livros dos Apleanos',
      title: 'Abra um *livro* da Academia',
      subtitle: 'Folheie páginas das obras publicadas pelos nossos acadêmicos.',
      buttonLabel: 'Ver todos os livros →',
    },
    social: { eyebrow: 'Acompanhe', title: 'A Academia nas redes', subtitle: '' },
  },
  academicos: {
    hero: {
      title: 'Acadêmicos e Patronos',
      subtitle:
        'Quarenta cadeiras, quarenta patronos. Toque em uma cadeira do plenário para conhecer quem a ocupa e a quem ela presta homenagem.',
    },
    plenary: {
      title: 'Escolha uma cadeira',
      hint: 'Clique ou toque em qualquer número do plenário ao lado para ver o acadêmico ocupante e seu patrono.',
      text: 'As cadeiras em verde já têm informações publicadas pela Academia.',
      emptyText: 'Os dados do acadêmico ocupante e do patrono desta cadeira serão publicados pela Secretaria da Academia.',
    },
    patronos: {
      eyebrow: 'Patronos',
      title: 'Os nomes que nos inspiram',
      subtitle:
        'Personalidades que construíram a cultura de Palmares e da Mata Sul e hoje dão nome às cadeiras da Academia.',
    },
    members: {
      eyebrow: 'Quadro acadêmico',
      title: 'Membros da Academia',
      subtitle: 'Acadêmicos que participam ativamente da vida da APLE.',
    },
    note: '',
  },
  presidentes: {
    hero: {
      title: 'Galeria dos Presidentes',
      subtitle: 'Os acadêmicos que conduziram a Academia Palmarense de Letras desde a sua fundação.',
    },
    note: '',
  },
  diretoria: {
    hero: {
      title: 'Diretoria Executiva',
      subtitle: 'Biênio 2026–2028 — eleita em Assembleia Geral em 28 de novembro de 2026.',
    },
    past: { eyebrow: 'Memória', title: 'Diretorias anteriores', subtitle: '' },
  },
  insignias: {
    hero: {
      title: 'Insígnias',
      subtitle: 'Os símbolos, as vestes e as honrarias que expressam a identidade da Academia Palmarense de Letras.',
    },
    mottoEyebrow: 'Lema da Academia',
  },
  historico: {
    hero: {
      title: 'Histórico',
      subtitle: 'Da fundação, em 2014, aos dias de hoje: a trajetória de uma Academia nascida na Terra dos Poetas.',
    },
    city: {
      eyebrow: 'Palmares',
      title: 'A Terra dos Poetas',
      paragraphs:
        'Na Mata Sul de Pernambuco, Palmares tem uma longa tradição literária — foi berço do poeta modernista Ascenso Ferreira e de gerações de jornalistas, cordelistas e escritores que fizeram da cidade a “Terra dos Poetas”.\n\nFoi para dar continuidade a essa herança que, em 9 de maio de 2014, nasceu a Academia Palmarense de Letras: uma instituição dedicada a reunir os escritores da cidade e da região, preservar a obra de seus antecessores e estimular novas vozes.',
      imageId: null,
    },
    timeline: { eyebrow: 'Linha do tempo', title: 'Marcos da nossa história', subtitle: '' },
  },
  noticias: {
    hero: {
      title: 'Notícias',
      subtitle: 'Sessões, posses, lançamentos e homenagens: acompanhe o que acontece na Academia.',
    },
  },
  galeria: {
    hero: {
      title: 'Galeria de Fotos',
      subtitle: 'Sessões solenes, posses, aniversários e encontros: a memória da Academia em imagens.',
    },
  },
  acervo: {
    hero: {
      title: 'Acervo',
      subtitle: 'Documentos, atas, estatuto, hino, poemas, discursos e a produção literária dos acadêmicos da APLE.',
    },
    galleryCard: {
      title: 'Galeria de Fotos',
      text: 'Álbuns com as fotografias das sessões, posses e eventos da Academia.',
    },
  },
  livros: {
    hero: {
      title: 'Livros dos Apleanos',
      subtitle: 'A estante da Academia: obras publicadas pelos acadêmicos da APLE. Escolha um livro e folheie suas páginas.',
    },
  },
};
