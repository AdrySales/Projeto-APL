/**
 * Livros dos Apleanos: transcrição da página "Livros dos Apleanos" do blog antigo.
 *
 * `cover` é a posição da imagem da capa naquela página (1 = primeira imagem).
 * Formato do texto das páginas: linha em branco separa parágrafos; quebra simples é mantida;
 * *texto* fica em itálico.
 */
import type { BookInput } from '@apl/shared';

export interface BookSeed extends Omit<BookInput, 'coverId' | 'slug'> {
  cover: number;
}

export const LIVROS: BookSeed[] = [
  {
    cover: 1,
    title: 'Luzes que me engrandecem',
    author: 'Avani Azevedo',
    year: '2006',
    publisher: 'Edição independente, Gráfica Inovação, Sirinhaém',
    synopsis:
      'Neste livro há um fio que interliga o eu, o outro e Deus: o envolvimento do poeta com o amor, com o sagrado e com os seus semelhantes, em forma de homenagens. Ler Avani é penetrar em algumas de suas câmaras secretas.',
    featured: true,
    pages: [
      {
        title: 'Sumário',
        text: `*Homenagens*

Luzes que me engrandecem
Nas letras do poeta
Quantos Ascensos podem existir?
Sport Clube do Recife
Guardiã da Cultura
Ser poeta
Pelé
És o meu encanto
O Sermão das Artes
Regresso à terra natal
Se amanhã eu não acordar!
Sonhos de um palhaço
Ser Palhaço
Socorro Duran`,
      },
      {
        title: 'Avani e a essência do ser',
        text: `Ler um poeta é descobrir seus segredos. É perceber que, por sua arte, descortinamos algo além das aparências encontradas nos lugares-comuns, como na face do homem, essa máscara que esconde o artista.

Tal descoberta é fascinante, pois de todos brota um olhar de contentamento quando se tem um segredo nas mãos... Na busca prazerosa, percebemos que *“O nada torna-se o tudo... e o tudo quase que domina o êxtase”*, como diz Avani Azevedo.

Continuando a procura, quase infinita das coisas parcialmente encobertas, o poeta passa a fazer parte de seus próprios mistérios. Quando pensa adentrar mundos alheios, observando a vida dos que estão a sua volta, condoendo-se da tristeza de outrem, percebe que tudo que escreveu sobre um alguém imaginado, aplica-se perfeitamente a si próprio. Assim, por mais que lance seu olhar para fatos distantes, o cimento de sua poética será sempre ele mesmo.

Dito isto, percebemos que ler Avani é penetrar em algumas de suas câmaras secretas sabendo que o poeta oculta o homem e este é escondido pelo poeta. Mas, por trás desta máscara, atestamos sua visão de mundo tão humanística e ao mesmo tempo filosófica desse escritor e teatrólogo pernambucano. Podemos encontrar sua veia poética delineando o amoroso, o sentimental, o sacro ou mesmo o carinho profundo ofertado às pessoas ou coisas que lhe são preciosas.

Enfim, essa é a essência de todo homem (e deste livro): o envolvimento de um ser com outro (que em sua instância máxima chama-se paixão), com Deus (diálogo entre a filosofia e a teologia) e com seus semelhantes (em forma de homenagens). Ou seja, nesta obra há um fio que interliga o eu, o outro e Deus, num relacionamento ora vertical, horizontal ou que se move dentro do próprio ser. Pronto! Aparentemente, não há mais segredo.

*Admmauro Gommes, poeta e professor*`,
      },
      {
        title: 'Ficha',
        text: `AZEVEDO, Avani. *Luzes que me engrandecem.* Edição Independente, Gráfica Inovação – Sirinhaém, 2006.`,
      },
    ],
  },
  {
    cover: 2,
    title: 'Ecclesia',
    author: 'José Durán y Durán',
    synopsis:
      'Poemas escritos ao longo dos últimos anos, com temas referentes à religião e às igrejas: um grito de protesto, um sonho de uma religião e uma igreja renovada, uma voz das inquietações de tantos discípulos de Jesus que clamam e anelam por vida e beleza.',
    orderInfo:
      'Pedidos pelo WhatsApp (81) 98891-3120.\nValor da unidade: R$ 50,00. Para enviar pelo correio: R$ 60,00.\nPagamento pelo PIX.',
    pages: [
      {
        title: '“Ecclesia”, nova obra do diácono José Durán y Durán',
        text: `Inspirado no magistério do Papa Francisco sobre a arte, a poesia, a literatura, a cultura, e na sua *“Carta aos Poetas”*, o diácono José Durán y Durán confirma o propósito de publicar os poemas, escritos ao longo dos últimos anos, com temas referentes à religião e às igrejas.

A Carta do Papa é uma magnífica orientação e um enorme incentivo para exercer o ministério poético.

Este serviço poético torna-se fundamental, na atual conjuntura da humanidade, para dar sabor e gosto à vida. Papa Francisco inspira e anima o poeta a difundir a fé com nova linguagem, criatividade e sem medo de ser criticado.

Após a leitura desta carta, Durán encontrou novo ânimo para publicar estes poemas, que são um grito de protesto; um sonho de uma religião e uma igreja renovada; uma voz das inquietações, suas e de tantos outros discípulos de Jesus, que clamam e anelam por vida e beleza.`,
      },
      {
        title: 'Palavra do autor',
        text: `*“Anseio que esta obra possa contribuir para uma contemplação ativa; para o resgate de momentos de atenção, de silêncio; para o exercício do pensamento crítico; para restituir a capacidade de orar; para viver a alegria da festa da poesia que nos liberta de um ativismo escravizante e inconsequente; para criar pontes, efetivar reconciliação, estreitar laços comunitários entre todos os seres criados.”*

José Durán y Durán`,
      },
    ],
  },
  {
    cover: 3,
    title: 'Revisão de texto, Coerência e coesão, Escrever: técnica e arte',
    subtitle: 'a senha, a chave e o segredo',
    author: 'João Lover',
    publisher: 'Gráfica Editora J. Andrade · colaboração de Iolita Campos · 452 páginas',
    synopsis:
      'A obra mostra caminhos a quem se aventura com o texto, com uma abordagem diferenciada sobre fatos textuais e detalhes não encontrados nas gramáticas e nos manuais.',
    pages: [
      {
        title: 'Apresentação',
        text: `*Revisão de texto, Coerência e coesão, Escrever: técnica e arte*, de João Lover, em 452 páginas (22,5 cm x 15,5 cm), a obra mostra caminhos a quem se aventura com o texto. Verifica-se uma abordagem diferenciada sobre fatos textuais. Apresentam-se detalhes não encontrados nas gramáticas e nos manuais. São exaustivamente trabalhados conceitos e exemplos. O(A) leitor(a) fica contemplado(a) com os comentários explicativos. Algumas afirmações e exemplos apresentados por teóricos são contestados.

Sobre o tema REVISÃO DE TEXTO, discute-se uma parte essencial com profundidade. O livro exprime que não há fórmula mágica para o sucesso, mas todos e todas podem aprender a técnica: instrumento fundamental para a expressão.

COERÊNCIA E COESÃO são duas propriedades primordiais do texto também debatidas detalhadamente (tipos e fatores). Evidencia-se que, com o texto, lida-se com lógica, significado e sentido, nesse caso, é imprescindível saber sintaxe gramatical.

Com o terceiro tema: ESCREVER: TÉCNICA E ARTE, apresentam-se elementos com os quais se envolve o escritor: são discutidos leitura, pensar, estilo e originalidade, inspiração e criação, ritmo e sonoridade, pesquisa e convivência com o texto, imagens, interpretação...

Recomenda-se que o escritor deve buscar expressar-se inteligentemente, construir um texto inteligível, não cansativo e agradável aos ouvidos. O livro concentra uma boa discussão sobre fatos textuais e atende a todos os interessados pelo texto.`,
      },
    ],
  },
  {
    cover: 4,
    title: 'O valor do sentimento',
    author: 'João Lover',
    synopsis: 'O quinto livro do poeta João Lover, chamado de Bruxo da Palavra: 126 poemas em estilo lírico-reflexivo.',
    pages: [
      {
        title: 'Apresentação',
        text: `*O valor do sentimento* é o quinto livro do poeta João Lover. Com 126 poemas, é a mais recente obra desse autor, que é chamado de Bruxo da Palavra.

João Lover revela um estilo lírico-reflexivo, concentra forte carga semântica na produção. Com técnica apurada e com destreza, manipula vocábulos, e os textos consubstanciam rimas (intensa musicalidade), metáforas e ritmo fluente. A temática é diversificada: romântica, erótica, política, filosófica, homenagens, crônica em forma de poema, crítica social...

Nesta obra, dispõe a ideia de que o sentimento é o comando. Duas perguntas: que valor damos ao sentimento e que sentimento nós temos? Os valores se materializam pelas atitudes.

*“O valor do sentimento”* deve ser lido por quem gosta de poesia e por quem deseja assimilar e/ou escrever textos poéticos.`,
      },
    ],
  },
  {
    cover: 5,
    title: 'Ascenso Ferreira para professores',
    subtitle: 'História, Literatura e Pesquisa Escolar',
    author: 'Vilmar Carvalho',
    chairNumber: 18,
    year: '2024',
    publisher: 'Editora Criart',
    synopsis:
      'Um livro escrito com muito compromisso. Uma declaração de amor à poesia e ao trato pelos professores e estudantes quando pesquisam poetas e poemas, especialmente o modernista Ascenso Ferreira.',
    pages: [
      {
        title: 'Apresentação',
        text: `*Ascenso Ferreira para professores: História, Literatura e Pesquisa Escolar* (Editora Criart, 2024).

Um livro escrito com muito compromisso. Uma declaração de amor à poesia e ao trato pelos professores e estudantes quando pesquisam poetas e poemas, especialmente o modernista Ascenso Ferreira.`,
      },
    ],
  },
  {
    cover: 6,
    title: 'Contos breves para tecer poesia',
    author: 'Vilmar Carvalho',
    chairNumber: 18,
    year: '2024',
    publisher: 'Editora Caravana, Ouro Preto (MG)',
    synopsis:
      'Primeiro livro de contos de Vilmar Carvalho publicado fora de Pernambuco: uma coletânea de 20 contos breves, de trama ágil e desfecho que surpreende o leitor.',
    pages: [
      {
        title: 'Apresentação',
        text: `*Contos breves para tecer poesia* (2024), primeiro livro de contos de Vilmar Carvalho publicado fora de Pernambuco.

A Editora Caravana, com sede em Ouro Preto-MG, selecionou para seu catálogo esta coletânea de 20 contos breves.

O gênero dos contos curtos — ou breves — é marcado pela ênfase no enunciado, e pelo desenrolar de uma trama ágil, marcada por um desfecho que surpreenda o leitor.`,
      },
    ],
  },
  {
    cover: 7,
    title: 'Digitais absolutas',
    subtitle: 'Poemas escolhidos',
    author: 'Tony Antunes',
    chairNumber: 8,
    synopsis:
      'A poesia é presa indomada; presa que não se prende em grades métricas. Antunes foge dos ritos convencionais e modela sua própria máxima.',
    pages: [
      {
        title: 'A inquieta poesia de Tony Antunes',
        text: `A poesia é presa indomada; presa que não se prende em grades métricas. Embora meiga e doce (continua fera bravia) e, de tanto espernear dentro do poeta, ressoa com intempestivos sonidos, e se aproxima da fronteira do intraduzível. Mas sempre será indomável. E quem ousa domesticar ou compreender tão enigmática e imaterial substância? A linguagem comum precisa de um intérprete ou destinatário.

O poema nem sempre. Na difícil aporia em delimitar o que é e o que pode ser (para lembrar Kant, em *noumenon*), Antunes foge dos ritos convencionais e modela sua própria máxima: *“Nas voltas que o mundo dá / as frísticas nauseantes / são somente aparências.”*

*Admmauro Gommes*
*Professor de Teoria Literária*`,
      },
    ],
  },
  {
    cover: 8,
    title: 'Cláusulas poéticas da neblina',
    author: 'Tony Antunes',
    chairNumber: 8,
    synopsis:
      'Sofisticado é o verso de Tony Antunes. Verdadeira imersão no terreno das letras provocativas: um criador de neologismos rebuscados e invencionices linguísticas.',
    pages: [
      {
        title: 'Prefácio',
        text: `Um dos fortes pilares que sustentam a inovação poética é a aparição repentina do espanto. Este elemento surpreende o leitor e até mesmo quem elabora o poema. Firma-se como bate-estaca indispensável na edificação do verso. Poesia que não causa estranheza é choupana fincada na areia e não resiste à ventania de uma crítica literária que seja a mais simplista possível.

Sofisticado é o verso de Tony Antunes. Verdadeira imersão no terreno das letras provocativas. Se considerarmos cada poema como um mundo novo, novíssima é a criação desse poeta que jamais repete uma fibra semântica. Por isso, supera a si mesmo em toda estrofe. É um criador de neologismos rebuscados e invencionices linguísticas. Espantoso. Esta é a palavra que define tal poeta.

Portanto, eis a advertência: Prepare-se para o confronto declarado no verso de Antunes: *“o éter e a ética supuram insanos.”*

Boa (e estranha) leitura!

*Admmauro Gommes*
*Professor de Teoria Literária*`,
      },
    ],
  },
  {
    cover: 9,
    title: 'Poemas & Prosas de Tony Antunes',
    author: 'Tony Antunes',
    chairNumber: 8,
    synopsis:
      'Um grito literário contra o entorpecimento da alma. Uma coletânea que não pede licença para entrar: invade, confronta, sacode.',
    pages: [
      {
        title: 'A poesia & a prosa de Tony Antunes',
        text: `*POEMAS & PROSAS DE TONY ANTUNES* é um grito literário contra o entorpecimento da alma. Uma coletânea que não pede licença para entrar — invade, confronta, sacode. Entre versos ultra-modernos e fragmentos daquilo que poderia ser o fim do mundo em poucas linhas, Tony Antunes apresenta sua "Poesia Absoluta": brutal, reflexiva, existencial.

Aqui, a linguagem poética é lâmina, e cada palavra corta as camadas da superficialidade cotidiana, sobretudo, quebra a sintaxe, entorta a semântica. Crônicas e microcontos que denunciam a hipocrisia da sociedade de consumo, a estética do vazio, a normalização da barbárie. Poesias que dialogam com a dor, a política, a saudade, o amor que apodrece e a morte que, por vezes, liberta.

Este livro não é sobre respostas. É sobre perguntas que ninguém quer fazer.

É para entortar juízos, alumbrar aos leitores e leitoras, é para transformar, ferir ou libertar!

Prepare-se: ao abrir estas páginas, você não será mais o(a) mesmo(a)!`,
      },
    ],
  },
  {
    cover: 10,
    title: 'A Nuvenzinha Fujona',
    author: 'Eliete Carvalho',
    synopsis: 'Livro infantil: a história de uma pequena nuvem esperta e corajosa que adora aventuras e defende a natureza.',
    pages: [
      {
        title: 'A história',
        text: `O livro infantil *"A Nuvenzinha Fujona"* conta a história de uma pequena nuvem esperta e corajosa que adora aventuras e defende a natureza.

Mesmo desobedecendo seus pais, ela sai de casa para salvar a Floresta das Borboletas Azuis, ameaçada por um incêndio. Transformando-se em uma lebre ágil, ela alerta todos os bichinhos sobre o perigo.

Sua missão, desde pequena, é proteger o Planeta Terra, suas florestas e animais.`,
      },
    ],
  },
  {
    cover: 11,
    title: 'O Menino que descobriu as palavras',
    author: 'Eliete Carvalho',
    synopsis: 'Livro infantil: a história de um menino que não sabia ler e, com a ajuda da professora e dos colegas, voltou a sorrir.',
    pages: [
      {
        title: 'A história',
        text: `O livro *"O Menino que descobriu as palavras"* conta a história de um menino que não sabia ler e se sentia triste, pois seus amigos já dominavam essa habilidade.

Sempre que a professora perguntava, ele respondia com timidez: *"Não sei, fessora!"*.

Porém, com a ajuda paciente e carinhosa da professora e dos colegas, ele finalmente aprendeu a ler. A partir daí, sua história mudou, transformando-se em *"O Menino que sabia ler"*, e ele, então, voltou a sorrir.`,
      },
    ],
  },
];
