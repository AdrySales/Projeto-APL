/**
 * Seed — popula o banco com o conteúdo do protótipo aprovado (textos, cadeiras, diretorias...).
 *
 * Idempotente: cada tabela só é preenchida se estiver vazia, e o administrador
 * só é criado se ainda não existir. Pode ser executado com segurança várias vezes.
 *
 * Uso: npm run db:seed
 */
import bcrypt from 'bcryptjs';
import { PrismaClient, type Prisma } from '@prisma/client';
import type { BoardMember, Council } from '@apl/shared';
import { DEFAULT_PAGES, DEFAULT_SETTINGS } from '../src/content/defaults';
import { storeImage } from '../src/modules/media/media.service';

const prisma = new PrismaClient();
const json = (v: unknown) => v as Prisma.InputJsonValue;

// ---------------------------------------------------------------- Imagens do acervo (blog da APLE)
const IMAGES: Record<string, { url: string; alt: string; caption: string }> = {
  diretoria: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhBURS6vePRhyBXuLm5v1T1YTLupYTOcDim-g8Z89kFgneFcIMoXQo7Je4UqWj5RbnJ-m4WBgefyruK84rtAoUZHpww5QJqwEXM_GNmpvqbAAONCUnkaIvFpgpmfY68-hemxm3NKqe41_-mQQrkuSe0L7POzFaV_oF8tRiwdeeaZHYbMwbXAq-dtVX2/s1080/FB_IMG_1673732636756.jpg',
    alt: 'Acadêmicos da Academia Palmarense de Letras reunidos',
    caption: 'Acadêmicos da APLE em sessão — imagem do acervo da Academia',
  },
  eleicao: {
    url: 'https://lh3.googleusercontent.com/-hBzUsUr86mk/aw2KIFFcUPI/AAAAAAAAEe0/Exi89Gjgm5M2RJFPUopno2rV5zKDYiL9wCNcBGAsYHQ/image.png',
    alt: 'Assembleia Geral de eleição da Diretoria 2026–2028',
    caption: 'Assembleia Geral de eleição — 28 de novembro de 2026',
  },
  posse2016: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjc5LvJ9acpXnKoZYfaRGNl5XHLga81ot6VY4SCTCLMJc_2AogeovM3UdiS-sFG4ggvP0LcdYUUD0Wk0-uarm62sbpb7_LGRjZl9uNZAiGscI-Vfx35UeQ8leiQX8dz6-_lGekrL-N-094/s1600/11252166_1611607545745439_7330775958051778763_n.jpg',
    alt: 'Posse da primeira diretoria da Academia Palmarense de Letras',
    caption: 'Primeiros anos da Academia — acervo APLE',
  },
  posse2020: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhdsuxjr2HgGEVICz8H-7A4HP7aE4SPaywSvb08EH3d7ZnPDrTGPdXvwvRBzr8cEtS0738-fDArcPH_MuEf06q0Xsje4f-00VhDylw5fLe0YxjV_MZSLKZSf_xcnlbYazf3sMppo3ffQqQ/s2048/IMG_9692.JPG',
    alt: 'Sessão de posse da diretoria em 2020',
    caption: 'Posse da diretoria — 19 de dezembro de 2020',
  },
  fardao: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhO_fSlpz6mgqTWgof0Gjrmmqrf0sUPxn6adBLKqyyaXFPq55-ucRm-Qtq1JkuW7WPywztd1IBzBhSlaGO_Ul4ruYRqTOPBmJmkgYropSnjFhcLtdBWcGjSsjZ7X-1lMo85t3RJhf3_964/s640/Fard%25C3%25A3o+da+APLE.jpg',
    alt: 'Fardão da Academia Palmarense de Letras',
    caption: 'Fardão da APLE',
  },
  ascenso: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhyAhHF-mPkxsjCDrWegwqYP1nFMBzQS1iY__g3EVh3WhFS1oYb7XLQV7haHEKsAUwvNlVQCwE2ZA4P1dK8yOx20Kj9c2FTpJKz3m37qZCTbu1_BPVwIpuD_Jw3z1hurcORoprWYhiPmH4/s320/COMENDA+ASCENSO+FERREIRA.JPG',
    alt: 'Medalha da Comenda Ascenso Ferreira',
    caption: 'Comenda Ascenso Ferreira',
  },
  severiano: {
    url: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjqvDporUUuvt0alarXt5vJ4FlF4jsamBbHouUsnUIMDSr_pDnkD3HNqvT8xozOjfL09hV_RjM0HO-3M2K4_fbfM_IN0PEHiI6ifm3db9uPU52WcITo-IeJqlXtIG5PA_xl9cC0p-1mN84/s320/COMENDA+Severiano+Lins_02.jpg',
    alt: 'Medalha da Comenda Comandante Severiano Primo da Fonseca Lins',
    caption: 'Comenda Comandante Severiano Lins',
  },
};

/** Baixa as imagens do acervo; se não houver internet, segue sem elas. */
async function importImages(): Promise<Record<string, string | null>> {
  const ids: Record<string, string | null> = {};
  if ((await prisma.media.count()) > 0) {
    console.log('• Mídia: já existe, pulando download');
    return Object.fromEntries(Object.keys(IMAGES).map((k) => [k, null]));
  }
  for (const [key, img] of Object.entries(IMAGES)) {
    try {
      const res = await fetch(img.url, { signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const media = await storeImage(Buffer.from(await res.arrayBuffer()), `${key}.jpg`);
      await prisma.media.update({ where: { id: media.id }, data: { alt: img.alt, caption: img.caption } });
      ids[key] = media.id;
      console.log(`  ✓ imagem "${key}"`);
    } catch (err) {
      ids[key] = null;
      console.warn(`  ⚠ imagem "${key}" não baixada (${(err as Error).message})`);
    }
  }
  return ids;
}

// ---------------------------------------------------------------- Dados do protótipo
const CHAIRS: Record<number, { ac: string; pat: string; life?: string; bio: string }> = {
  3: { ac: 'Maria do Socorro Barros y Durán', pat: 'Waldemar Lopes', bio: 'Jornalista precoce: aos 15 anos, em 1926, fundou o jornal “O Ideal”. Seguiu carreira no Recife e no Rio de Janeiro, onde atuou inclusive no IBGE.' },
  8: { ac: 'Tony Antunes', pat: 'Pai de Jaorish Teles', bio: 'Patrono ligado à família de Jaorish Teles, líder do Grupo Cultural dos Palmares (GRUCALP). Nome completo a confirmar com a Secretaria.' },
  15: { ac: 'Paulo Profeta', pat: 'Aloisio da Silva Fraga', life: '1919', bio: 'Nascido em Palmares em 1919, integrou a Força Expedicionária Brasileira na Segunda Guerra Mundial, trabalhou no comércio e na contabilidade e publicou “Fotografia em Verso” (1998).' },
  18: { ac: 'Vilmar Carvalho', pat: 'Fábio Coelho da Silva', life: '1876 – 1908', bio: 'Poeta, jornalista e tradutor. Escreveu para diversos jornais de Palmares e para o Diário de Pernambuco. Faleceu aos 32 anos, vítima da febre amarela.' },
  25: { ac: 'Nonato Barakah', pat: 'Givanilton Mendes', bio: 'Patrono da cadeira ocupada pelo poeta Nonato Barakah, membro cofundador da Academia.' },
  29: { ac: 'Sylvia Beltrão', pat: 'Ezequias Pessoa de Siqueira', life: '1932', bio: 'Nascido em 1932 na região de Palmares, trabalhou na saúde pública e cultivou a poesia metrificada e o verso humorístico. Figura na antologia “Poetas de Palmares” (1973).' },
  30: { ac: 'Adriano de Souza Sales', pat: 'Dom José Pereira Alves', life: '1885 – 1947', bio: 'Bispo católico nascido em Palmares. Foi bispo de Natal e, depois, de Niterói, e vice-presidente da Academia Pernambucana de Letras.' },
  35: { ac: 'Janilson Sales da Silva Oliveira', pat: 'José Lagreca', bio: 'Patrono da cadeira ocupada pelo atual presidente eleito da Academia, Janilson Sales.' },
};

const MEMBERS = ['José Ferreira Sales Filho (Picapau)', 'José Avani Tavares de Azevedo', 'Diego Romero Moreira Lopes', 'Luciano França', 'Maria da Conceição Ramos', 'José Durán y Durán', 'Célio Ferreira de Queiroz', 'Jussara Koury', 'Marcos Meyer', 'Eduardo Silva de Menezes', 'Reginaldo Oliveira', 'Rute Maria da Costa', 'Vanessa Ferreira dos Santos', 'José Rodrigues Filho', 'Juarez Carlos', 'Arantes Gomes', 'Ricardo Guerra', 'Elias Sabino de Oliveira', 'Erivaldo Santos', 'Marcondes Calazans', 'Eliete Carvalho', 'Lenivaldo Marques da Silva Lima'];

const PRESIDENTS = [
  { name: 'Ricardo Antônio Guerra da Silva', term: '2015 – 2016', description: 'Primeiro presidente da Academia. Tomou posse em 9 de maio de 2015.' },
  { name: 'Juarez Carlos', term: '2016 – 2020', description: 'Conduziu a APLE por dois biênios consecutivos, período em que foram criadas as Comendas da Academia.' },
  { name: 'Adriano de Souza Sales', term: '2020 – 2022', description: 'Empossado em 19 de dezembro de 2020, em sessão especial no salão da Secretaria Municipal de Educação.' },
  { name: 'Maria da Conceição Ramos', term: '2022 – 2024', description: 'Primeira mulher a presidir a Academia Palmarense de Letras.' },
  { name: 'Vilmar Antônio Carvalho', term: '2025 – 2026', description: 'Poeta e historiador. Em sua gestão foi instituído o Certificado Jaorish Teles.' },
  { name: 'Janilson Sales da Silva Oliveira', term: '2026 – 2028', description: 'Eleito em 28 de novembro de 2026. Ocupa a cadeira nº 35, patrono José Lagreca.', isCurrent: true, badge: 'Presidente eleito' },
];

const bm = (role: string, name: string, subtitle = '', highlight = false): BoardMember => ({ role, name, subtitle, photoId: null, highlight });
const pairs = (list: [string, string][]) => list.map(([r, n]) => bm(r, n));

const BOARDS: { title: string; description: string; isCurrent?: boolean; members: BoardMember[]; councils: Council[]; image?: string }[] = [
  {
    title: 'Biênio 2026–2028',
    description: 'Eleita em Assembleia Geral em 28 de novembro de 2026.',
    isCurrent: true,
    image: 'eleicao',
    members: [
      bm('Presidente', 'Janilson Sales da Silva Oliveira', 'Cadeira 35 · Patrono José Lagreca', true),
      bm('Vice-presidente', 'Nonato Barakah', 'Cadeira 25 · Patrono Givanilton Mendes', true),
      bm('Secretário', 'Adriano de Souza Sales'),
      bm('Tesoureiro', 'José Ferreira Sales Filho', 'Picapau'),
      bm('Bibliotecário', 'José Avani Tavares de Azevedo'),
      bm('Dir. de Publicidade', 'Diego Romero Moreira Lopes'),
      bm('Orador', 'Luciano França'),
    ],
    councils: [
      { title: 'Conselho Fiscal', items: ['José Durán y Durán', 'Célio Queiroz', 'Conceição Ramos'] },
      { title: 'Suplentes', items: ['José Rodrigues Filho', 'Vanessa Ferreira dos Santos', 'Marcos Meyer'] },
      { title: 'Comissão Eleitoral 2026', items: ['Lenivaldo Marques da Silva Lima — Presidente', 'Rute Maria da Costa — Secretária', 'Maria do Socorro Barros y Durán — Fiscal'] },
    ],
  },
  { title: 'Biênio 2025–2026', description: '', councils: [], members: pairs([['Presidente', 'Vilmar Antônio Carvalho'], ['Vice-presidente', 'Célio Ferreira de Queiroz'], ['Secretário', 'Eduardo Silva de Menezes'], ['Tesoureiro', 'José Ferreira Sales Filho (Picapau)'], ['Bibliotecário', 'Janilson Sales da Silva Oliveira'], ['Dir. de Publicidade', 'Tony Antunes'], ['Oradora', 'Maria da Conceição Ramos'], ['Conselho Fiscal', 'José Durán y Durán, Marcos Meyer, Avani Azevedo']]) },
  { title: 'Gestão 2022–2024', description: '', councils: [], members: pairs([['Presidente', 'Conceição Ramos'], ['Vice-presidente', 'Reginaldo Oliveira'], ['Secretário', 'Janilson Sales'], ['Tesoureiro', 'José Durán'], ['Comunicação', 'Diego Moreira'], ['Biblioteca', 'Marcondes Calazans'], ['Orador Oficial', 'Luciano França']]) },
  { title: 'Biênio 2020–2022', description: '', councils: [], image: 'posse2020', members: pairs([['Presidente', 'Adriano Sales'], ['Vice-presidente', 'Rute Costa'], ['Secretária', 'Vanessa Ferreira'], ['Tesoureiro', 'Célio Queiroz'], ['Biblioteca', 'Eduardo Menezes'], ['Publicidade', 'Erivaldo Santos'], ['Orador', 'Janilson Sales']]) },
  { title: 'Biênio 2018–2020', description: '', councils: [], members: pairs([['Presidente', 'Juarez Carlos'], ['Vice-presidente', 'Arantes Gomes'], ['Secretária', 'Conceição Ramos'], ['Tesoureiro', 'Adriano Sales'], ['Publicidade', 'Erivaldo Santos'], ['Bibliotecário', 'Marcos Meyer'], ['Orador', 'Reginaldo Oliveira']]) },
  { title: 'Biênio 2016–2018', description: '', councils: [], members: pairs([['Presidente', 'Juarez Carlos'], ['Vice-presidente', 'Arantes Gomes'], ['Secretário', 'Adriano Sales'], ['Tesoureiro', 'José Sales (Poeta Picapau)'], ['Publicidade', 'Sylvia Beltrão'], ['Bibliotecário', 'Nonato Barakah'], ['Orador', 'Elias Sabino de Oliveira']]) },
  { title: 'Primeira Diretoria (2015–2016)', description: '', councils: [], image: 'posse2016', members: pairs([['Presidente', 'Ricardo Guerra'], ['Vice-presidente', 'Socorro Durán'], ['Secretaria e Tesouraria', 'Juarez Carlos'], ['Comunicação', 'Arantes Gomes']]) },
];

const INSIGNIAS = [
  { tag: 'Identidade', title: 'Brasão e Selo', icon: 'seal', description: 'O selo da APLE identifica a Academia em seus documentos, diplomas e publicações oficiais, e acompanha o lema “Respeito, Amor e Harmonia”.' },
  { tag: 'Veste acadêmica', title: 'Fardão da APLE', image: 'fardao', icon: 'cert', description: 'Traje de gala usado pelos acadêmicos nas sessões solenes, posses e cerimônias oficiais — expressão visual da dignidade da cadeira que cada membro ocupa.' },
  { tag: 'Comenda · 2016', title: 'Comenda Ascenso Ferreira', image: 'ascenso', icon: 'cert', description: 'Homenageia o poeta palmarense Ascenso Ferreira (1895–1965), nome do modernismo e da poesia regional. Distingue quem contribui para a cultura e a educação de Palmares e região. Aprovada em outubro de 2016.' },
  { tag: 'Comenda · 2017', title: 'Comenda Comandante Severiano Primo da Fonseca Lins', image: 'severiano', icon: 'cert', description: 'Celebra o palmarense nascido em 1902, pioneiro da aviação civil brasileira. Reconhece contribuições à cultura, à cidadania e à solidariedade na Mata Sul. Aprovada em junho de 2017.' },
  { tag: 'Honraria · 2025', title: 'Certificado Jaorish Teles', icon: 'cert', description: 'Criado para homenagear os trabalhadores da cultura de Palmares e da Mata Sul, em memória de Jaorish Teles, líder do Grupo Cultural dos Palmares (GRUCALP). Entregue pela primeira vez em dezembro de 2025.' },
  { tag: 'Símbolo', title: 'Hino da APLE', icon: 'music', description: 'Letra e música de Luciano França, com refrão musical de Reginaldo Oliveira. Entoado nas sessões solenes da Academia.', linkUrl: '/acervo/hino-da-aple', linkLabel: 'Ouvir e ler o Hino →' },
];

const TIMELINE = [
  { year: '2014', title: 'Fundação da Academia', description: 'Em 9 de maio, nasce a Academia Palmarense de Letras, com 40 cadeiras efetivas — 25 para Palmares e 15 para a Mata Sul.' },
  { year: '2015', title: 'Primeiro presidente', description: 'Ricardo Antônio Guerra da Silva toma posse como presidente em 9 de maio.' },
  { year: '2016', title: 'Comenda Ascenso Ferreira', description: 'Em outubro, a Academia aprova sua primeira comenda, em homenagem ao grande poeta palmarense.' },
  { year: '2017', title: 'Comenda Severiano Lins', description: 'Em junho, é criada a comenda que celebra o pioneiro palmarense da aviação civil.' },
  { year: '2020', title: 'Nova diretoria', description: 'Em 19 de dezembro, sessão especial dá posse à diretoria presidida por Adriano Sales.' },
  { year: '2022', title: '“A palavra feminina”', description: 'Publicação do e-book gratuito com a poesia contemporânea de autoras da Mata Sul de Pernambuco.' },
  { year: '2025', title: 'Tributos e homenagens', description: '1º tributo ao poeta Juareiz Correya no Teatro Cinema Apolo, Semana do Cordelista e criação do Certificado Jaorish Teles.' },
  { year: '2026', title: 'Nova gestão eleita', description: 'Em 28 de novembro, Janilson Sales é eleito presidente para o biênio 2026–2028.' },
];

// Notícias, álbuns e páginas do Acervo vêm do importador do blog: prisma/import-blogger.ts

// ---------------------------------------------------------------- Execução
async function main() {
  console.log('🌱 Seed — Academia Palmarense de Letras');

  // Administrador
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || password.length < 10) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (mín. 10 caracteres) no .env');
  }
  if ((await prisma.adminUser.count()) === 0) {
    await prisma.adminUser.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`• Administrador criado: ${email}`);
  } else {
    console.log('• Administrador: já existe, mantido');
  }

  const img = await importImages();

  if (!(await prisma.siteSettings.findUnique({ where: { id: 'site' } }))) {
    await prisma.siteSettings.create({ data: { id: 'site', data: json(DEFAULT_SETTINGS) } });
    console.log('• Configurações gerais');
  }

  const pages = structuredClone(DEFAULT_PAGES);
  pages.inicio.about.imageId = img.diretoria ?? null;
  pages.historico.city.imageId = img.posse2016 ?? null;
  for (const [key, data] of Object.entries(pages)) {
    if (!(await prisma.pageContent.findUnique({ where: { key } }))) {
      await prisma.pageContent.create({ data: { key, data: json(data) } });
    }
  }
  console.log('• Conteúdo das abas');

  if ((await prisma.chair.count()) === 0) {
    await prisma.chair.createMany({
      data: Array.from({ length: 40 }, (_, i) => {
        const c = CHAIRS[i + 1];
        return { number: i + 1, occupantName: c?.ac ?? '', patronName: c?.pat ?? '', patronLife: c?.life ?? '', patronBio: c?.bio ?? '' };
      }),
    });
    console.log('• 40 cadeiras');
  }

  if ((await prisma.member.count()) === 0) {
    await prisma.member.createMany({ data: MEMBERS.map((name, order) => ({ name, order })) });
    console.log('• Membros');
  }

  if ((await prisma.president.count()) === 0) {
    await prisma.president.createMany({ data: PRESIDENTS.map((p, order) => ({ ...p, order })) });
    console.log('• Presidentes');
  }

  if ((await prisma.board.count()) === 0) {
    for (const [order, b] of BOARDS.entries()) {
      await prisma.board.create({
        data: {
          title: b.title,
          description: b.description,
          isCurrent: Boolean(b.isCurrent),
          members: json(b.members),
          councils: json(b.councils),
          imageId: b.image ? (img[b.image] ?? null) : null,
          order,
        },
      });
    }
    console.log('• Diretorias');
  }

  if ((await prisma.insignia.count()) === 0) {
    await prisma.insignia.createMany({
      data: INSIGNIAS.map(({ image, ...i }, order) => ({ ...i, imageId: image ? (img[image] ?? null) : null, order })),
    });
    console.log('• Insígnias');
  }

  if ((await prisma.timelineEvent.count()) === 0) {
    await prisma.timelineEvent.createMany({ data: TIMELINE.map((t, order) => ({ ...t, order })) });
    console.log('• Linha do tempo');
  }

  console.log('✅ Seed concluído — para copiar notícias, fotos e páginas do blog: npm run db:import-blog');
}

main()
  .catch((err) => {
    console.error('❌ Seed falhou:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
