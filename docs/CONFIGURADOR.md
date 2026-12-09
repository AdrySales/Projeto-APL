# Manual do Configurador

O Configurador é o painel onde você mantém o site da Academia Palmarense de Letras: notícias, fotos, textos, acadêmicos, diretorias e tudo o mais. Ele fica em um endereço separado do site:

- **Site:** `https://aple.org.br`
- **Configurador:** `https://admin.aple.org.br`

As mudanças salvas aparecem no site em segundos. Basta recarregar a página do site.

---

## Entrar e sair

1. Acesse o endereço do Configurador e informe e-mail e senha.
2. Para sair, use **Sair**, no canto da tela.
3. Para trocar o e-mail ou a senha, vá em **Sistema → Minha conta**. A senha precisa ter pelo menos 10 caracteres.

Por segurança, após 10 tentativas erradas o login fica bloqueado por 15 minutos.

## O menu lateral

| Grupo | Item | O que você faz ali |
|---|---|---|
| | **Painel** | Resumo do site e atalhos |
| Conteúdo | **Notícias** | Escrever, editar, publicar e apagar notícias |
| | **Galeria de Fotos** | Criar álbuns de fotos de eventos |
| | **Acervo** | Páginas como Estatuto, Atas, Editais, Hino, Poemas e Discursos |
| | **Livros** | Livros dos acadêmicos, com capa, apresentação e páginas para ler no site |
| | **Biblioteca de mídia** | Todas as imagens, áudios e documentos (PDF, Word...) do site |
| Abas do site | **Início** | Textos e imagem da página inicial, incluindo a vitrine de livros |
| | **Acadêmicos e Patronos** | As 40 cadeiras, os membros e os textos da página |
| | **Presidentes** | Galeria dos presidentes |
| | **Diretoria** | Diretoria atual e anteriores |
| | **Insígnias** | Brasão, fardão, comendas, hino... |
| | **Histórico** | Linha do tempo e textos da página |
| | **Outras páginas** | Textos de cabeçalho de Notícias, Galeria, Acervo e Livros |
| Sistema | **Configurações gerais** | Nome, logotipo, lema, contatos, redes sociais e rodapé |
| | **Minha conta** | Trocar e-mail e senha |

## Dicas que valem para todo o painel

- **Salvar:** a barra no rodapé do formulário mostra se há alterações pendentes. Se tentar sair com algo sem salvar, o painel avisa.
- **Destaque dourado em títulos:** escreva a palavra entre asteriscos, `*Mata Sul*`, para ela aparecer em *itálico dourado*. Use Enter para quebrar a linha do título.
- **Parágrafos:** nos campos de texto longo, deixe uma linha em branco entre os parágrafos.
- **Campos vazios:** quase todo campo pode ficar vazio. Quando isso acontece, o elemento simplesmente some do site.
- **Ordem das listas:** em Presidentes, Membros, Diretorias, Insígnias, Linha do tempo, Álbuns, Acervo e Livros, **arraste os itens** pela alça (o ícone de pontinhos à esquerda) para mudar a ordem em que aparecem no site.
- **Ver no site:** a maioria das telas tem um botão para abrir a página correspondente do site.

## Imagens, áudios e documentos

Tudo fica na **Biblioteca de mídia**. Os botões *Todos / Imagens / Áudios / Documentos* filtram o que aparece.

1. **Enviar:** arraste os arquivos para a área tracejada ou clique em *Escolher no computador*. Dá para enviar vários de uma vez.
   - Imagens: JPG, PNG, WEBP, GIF ou AVIF, até 15 MB. O sistema reduz e otimiza automaticamente.
   - Áudios: MP3, M4A, OGG ou WAV, até 40 MB.
   - Documentos: PDF, Word (DOC, DOCX, ODT), Excel (XLS, XLSX) ou PowerPoint (PPT, PPTX), até 40 MB. São guardados como enviados, sem alteração.
2. **Descrição (texto alternativo):** descreva o que aparece na foto, por exemplo "Acadêmicos de fardão na posse de 2020". Ela é lida por pessoas cegas e ajuda o Google. O filtro *Só imagens sem descrição* mostra as que faltam.
3. **Legenda:** texto exibido abaixo da imagem em algumas partes do site.
4. **Usar em uma página:** em qualquer formulário com campo de imagem, clique em *Escolher imagem*, selecione na biblioteca (ou envie uma nova ali mesmo) e salve.
5. **Excluir:** se a imagem estiver em uso, o painel mostra onde. Só use *Excluir mesmo assim* se tiver certeza, porque ela sumirá desses lugares.

A descrição e a legenda são editadas uma vez e valem em todo o site.

**Documentos:** cada documento aparece como um cartão com o formato (PDF, Word, Excel, PowerPoint), o nome do arquivo e o tamanho. Ao clicar nele, o botão *Abrir / baixar* mostra o arquivo. Escreva uma **descrição** clara (ex.: "Estatuto da Academia — versão 2024"): é ela que vira o texto do link quando o documento é inserido em uma notícia ou no Acervo.

## Notícias

1. **Notícias → Nova notícia.**
2. Preencha título, data e um resumo curto (aparece nas listagens).
3. Escreva o texto no editor. A barra de ferramentas tem negrito, itálico, títulos, listas, citação, link, **inserir imagem** e **inserir documento** da biblioteca.
   - *Inserir documento* (ícone de folha) abre a biblioteca já filtrada em documentos (dá para enviar um novo ali mesmo). O painel coloca no texto um link para o arquivo, usando a descrição do documento (ou o nome do arquivo). Se você **selecionar um trecho do texto antes**, esse trecho é que vira o link — por exemplo, selecione "leia a ata completa" e insira o PDF da ata.
4. **Capa:** a imagem principal, usada na lista de notícias e no destaque da página inicial.
5. **Galeria:** fotos extras exibidas no fim da notícia, com visualização ampliada.
6. **Destaque na página inicial:** marque para que a notícia fique no bloco grande da Início. Se nenhuma estiver marcada, aparece a mais recente.
7. **Salvar rascunho** guarda sem publicar. **Publicar** coloca no site. **Despublicar** tira do ar sem apagar.

O *endereço (slug)* é criado sozinho a partir do título. Só altere se souber o que está fazendo, porque links antigos deixam de funcionar.

## Galeria de Fotos (álbuns)

1. **Galeria de Fotos → Novo álbum.**
2. Dê um título (ex.: "Posse da Diretoria 2026–2028") e, se quiser, a data e uma descrição.
3. Em **Fotos**, selecione ou envie as imagens e arraste para ordenar.
4. A **capa** é opcional. Sem ela, vale a primeira foto.
5. Desmarque **Publicado** para esconder o álbum sem apagá-lo.

## Acervo

O Acervo reúne as páginas que antes ficavam no blog, organizadas em quatro seções: **A Academia**, **Documentos e Atas**, **Produção Literária** e **Memória e Eventos**.

- Cada página tem título, seção, resumo, texto (mesmo editor das notícias), imagem de capa opcional e **áudio** opcional. É assim que o Hino da APLE tem seu player.
- Para publicar uma nova ata ou edital, abra a página correspondente e acrescente o texto, ou crie uma página nova.
- Para oferecer o arquivo original (PDF, Word...), use o botão **Inserir documento** do editor: o visitante clica no link e abre ou baixa o arquivo.

## Livros

A tela **Livros** cuida da estante "Livros dos Apleanos": os livros publicados pelos acadêmicos. A ordem da lista é a ordem da estante no site (arraste para mudar).

1. **Livros → Novo livro.**
2. Preencha **título** e **autor(a)** (obrigatórios) e, se quiser, subtítulo, ano, editora/edição e a **cadeira** do autor na Academia (escolha *Nenhuma* se não se aplica).
3. **Capa:** escolha a imagem na biblioteca. De preferência na vertical, como a capa impressa.
4. **Apresentação:** o texto de contracapa, exibido junto do livro.
5. **Como adquirir:** escreva como comprar (ex.: "Pedidos pelo WhatsApp (81) 99999-0000 · R$ 40,00") e, se houver, o **link para comprar** (loja virtual ou link do WhatsApp).
6. **Páginas de leitura:** sumário, prefácio, apresentação, trechos ou poemas que o visitante pode folhear no livro aberto do site.
   - Clique em **Adicionar página** e escreva o título (opcional) e o texto.
   - Cada página aparece como um cartão; clique no título para abrir ou fechar. *Abrir todas* e *Fechar todas* ajudam em livros com muitas páginas.
   - Arraste pela alça (ou use as setas) para mudar a ordem; a lixeira remove a página (só vale depois de salvar).
   - **Formato do texto:** deixe uma **linha em branco** entre parágrafos; uma quebra de linha simples (Enter) é mantida, ideal para os versos de um poema; escreva `*palavra*` para deixá-la em *itálico*. Textos longos são divididos sozinhos em várias folhas.
7. **Destaque na página inicial:** marque para que o livro apareça **aberto** na vitrine da Início. Se nenhum estiver marcado, aparece o primeiro da lista.
8. Desmarque **Publicado** para preparar o livro sem mostrá-lo. O botão **Ver no site** abre a página do livro.

Os textos do topo da aba Livros ficam em **Outras páginas → Livros**.

### Vitrine de livros na página inicial

Em **Abas do site → Início**, a seção **Vitrine de livros** controla o livro aberto da página inicial: desmarque *Exibir na página inicial* para escondê-la, e ajuste a chamada (texto pequeno dourado), o título (use `*palavra*` para o destaque em itálico dourado), o subtítulo e o texto do botão que leva à aba Livros. O livro mostrado é o marcado como **Destaque** na tela Livros.

## Acadêmicos e Patronos

- **Cadeiras:** as 40 cadeiras do plenário. Clique em uma para preencher o acadêmico ocupante, o patrono, as datas de vida, a biografia e as fotos. Cadeiras preenchidas ficam em azul no site.
  - **Biografia (resumo):** texto curto exibido ao clicar na cadeira e no cartão do patrono.
  - **Biografia completa do patrono:** texto longo, opcional, com a vida e a obra em detalhes. Aparece na página própria do patrono no site. Deixe uma linha em branco entre os parágrafos.
- **Membros:** a lista "Membros da Academia". Desmarque *Exibir no site* para esconder alguém sem apagar.

## Presidentes e Diretoria

- **Presidentes:** marque **Presidente atual** em quem está no cargo; o anterior é desmarcado sozinho. O campo *Faixa* troca o texto automático "6º Presidente" (ex.: "Presidente eleito").
- **Diretorias:** cada gestão tem cargos e nomes. Marque **Destaque** nos cargos que devem aparecer em cartões grandes (Presidente e Vice). Marque **Diretoria atual** na gestão vigente; as demais vão para "Diretorias anteriores". Nos conselhos, escreva um nome por linha.

## Configurações gerais

Aqui ficam o nome da Academia, o slogan, o **logotipo/brasão** (sem ele, o site usa o brasão oficial da APLE, que já vem com o site), as palavras do lema, e-mail, endereço, redes sociais, textos do rodapé e a descrição usada pelo Google.

---

### Precisa de ajuda?

- Algo não salva? Veja a mensagem em vermelho ao lado do campo: ela explica o que falta.
- O site não mostra a mudança? Recarregue a página do site (Ctrl + F5).
