/**
 * Antologias da Academia (aba /antologias): as obras publicadas pela Academia Palmarense de Letras.
 *
 * `cover` é o arquivo da capa em prisma/content/capas/.
 * Formato do texto: linha em branco separa parágrafos; quebra simples é mantida;
 * *texto* fica em itálico. A sinopse também aparece como folha "Sobre o livro" no livro aberto.
 */
import type { BookInput } from '@apl/shared';

export interface BookSeed extends Omit<BookInput, 'coverId' | 'slug'> {
  cover: string;
}

export const LIVROS: BookSeed[] = [
  {
    cover: 'perseguicao-a-um-sonho.webp',
    title: 'Academia Palmarense de Letras',
    subtitle: 'A perseguição a um sonho',
    author: 'Luciano França',
    year: '2016',
    synopsis:
      'O livro *Academia Palmarense de Letras – A perseguição a um sonho*, de autoria individual do Acadêmico Luciano França, reúne fatos históricos que narram a trajetória de fundação da APLE (Academia Palmarense de Letras) entre os anos de 2013 e 2015.',
  },
  {
    cover: 'primeira-antologia.webp',
    title: 'Primeira Antologia',
    subtitle: 'Academia Palmarense de Letras – Casa Ascenso Ferreira',
    author: 'Academia Palmarense de Letras',
    year: '2016',
    publisher: 'JC Editora · coordenação de Juarez Carlos e Adriano Sales',
    synopsis:
      'A *Primeira Antologia da Academia Palmarense de Letras* foi a coletânea inaugural da instituição, reunindo textos de poemas e crônicas de seus acadêmicos. A publicação inaugurou os registros literários coletivos do quadro da APLE, com edição da JC Editora e coordenação dos Acadêmicos Juarez Carlos e Adriano Sales.',
  },
  {
    cover: 'segunda-antologia.webp',
    title: 'Segunda Antologia',
    subtitle: 'Crônicas, poemas e cordéis',
    author: 'Academia Palmarense de Letras',
    year: '2020',
    publisher: 'Edições Rascunhos · coordenação de Arantes Gomes e Adriano Sales',
    synopsis:
      'A *Segunda Antologia da Academia Palmarense de Letras* consolidou o protagonismo das publicações coletivas entre os membros da APLE, ampliando o repertório da entidade ao incorporar o gênero do cordel às obras reunidas. Foi editada pela Edições Rascunhos, sob coordenação dos Acadêmicos Arantes Gomes e Adriano Sales.',
  },
  {
    cover: 'terceira-antologia.webp',
    title: 'Terceira Antologia',
    subtitle: 'Academia Palmarense de Letras – Casa Ascenso Ferreira',
    author: 'Academia Palmarense de Letras',
    year: '2023',
    publisher: 'Edições Rascunhos · coordenação de Conceição Ramos e Adriano Sales',
    synopsis:
      'A *Terceira Antologia da Academia Palmarense de Letras* representou um passo inovador na produção de livros coletivos na Terra dos Poetas, congregando diferentes modalidades literárias assinadas pelos coautores acadêmicos. Teve edição da Edições Rascunhos e coordenação dos Acadêmicos Conceição Ramos e Adriano Sales.',
    featured: true,
  },
];
