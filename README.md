<p align="center">
  <img src="public/img/logo-256.webp" alt="Logo Universo da Imaginação 3D" width="160" />
</p>

<h1 align="center">Universo da Imaginação 3D</h1>

<p align="center">
  Site da loja <a href="https://www.instagram.com/universo_da_imaginacao_3d/">@universo_da_imaginacao_3d</a>: peças criativas e personalizadas em impressão 3D.<br />
  Objetos 3D interativos, animações e layout que se ajusta do celular pequeno ao monitor grande.
</p>

<p align="center">
  <a href="https://universodaimaginacao.vercel.app/"><strong>Ver o site no ar →</strong></a>
</p>

[![O site no monitor, no tablet e no celular](docs/prints/telas.jpg)](https://universodaimaginacao.vercel.app/)

## Em todo tipo de tela

O layout muda conforme a tela, em vez de só encolher. No computador, o texto fica ao lado da logo. No celular, a logo vai para cima e o botão de encomendar ocupa a largura toda. Com o celular deitado, tudo cabe numa altura de 390 px, sem rolar para ver o botão.

![O site no tablet deitado, celular deitado, celular pequeno e tablet em pé](docs/prints/formatos.jpg)

Cada seção tem uma versão pensada para o celular:

![Seções do site no celular: impressão, criações, brilha no escuro, chaveiro e como encomendar](docs/prints/celular-secoes.jpg)

No tablet, a impressora ganha a tela inteira e as peças ficam em duas colunas:

![Impressora e criações no tablet](docs/prints/tablet-secoes.jpg)

O menu do celular abre em tela cheia, a partir do botão, e trava a página por baixo. A seção onde você está fica destacada.

<p align="center">
  <img src="docs/prints/celular-menu.jpg" alt="Menu aberto no celular" width="280" />
</p>

Testado em 320 × 568, 390 × 844, 844 × 390, 820 × 1180, 1180 × 820, 1024 × 768 e 1440 × 900, sem rolagem lateral em nenhum deles.

## Objetos 3D

Todos os objetos são feitos em código com [three.js](https://threejs.org/), sem arquivos de modelo para baixar. As peças imitam plástico impresso: um shader desenha as **linhas de camada** da impressão na superfície, como numa peça real de impressora FDM.

| Objeto | Onde aparece | Como foi feito |
|---|---|---|
| **Medalhão da logo** | Início e rodapé | A logo original, sem retoque, nas duas faces de um disco com borda de filamento |
| **Carretéis de filamento** | Em órbita da logo e na impressora | Carretel com o fio enrolado em espiral, em seis cores |
| **Engrenagem, cubo vazado, chave estrela e cristais** | Em órbita da logo | Os mesmos elementos que aparecem na logo, agora em 3D |
| **Cubo 2 × 2 × 2** | Em órbita da logo | O cubo da logo, que se abre e se fecha |
| **Impressora 3D** | Seção de impressão | Mesa com grade, pórtico, bico de latão e carretel girando |
| **Gatinhos fantasmas** | Criações e brilha no escuro | Corpo de lençol com barra ondulada, orelhas, rabo e patinhas |
| **Dragão articulado** | Criações e brilha no escuro | 30 elos com espinhos, patas, chifres e cabeça, que serpenteiam |
| **Polvo articulado** | Criações e impressão | Oito tentáculos de seis elos cada, que balançam sozinhos |
| **Caneca porta-lata** | Criações | Caneca com alça, lata de alumínio dentro e estrelas na lateral |
| **Chaveiros** | Criações | Chave estrela e disco voador com argola de metal, balançando |
| **Monge da calma** | Criações e impressão | Bebê em meditação, de olhos fechados |
| **Chaveiro com nome** | Seu chaveiro | Letras em 3D na fonte Montserrat, a mesma da logo |

Todas as cenas são desenhadas por um único contexto WebGL e copiadas para cada vitrine. Por isso, a página aguenta vários objetos 3D ao mesmo tempo. As cenas fora da tela param de desenhar, e em aparelhos lentos a resolução baixa sozinha.

## Interações

- **Arrastar para girar:** a logo, as peças das criações, a impressora, o dragão e o chaveiro giram com o dedo ou o mouse, com inércia ao soltar. A rolagem da página continua funcionando no celular.
- **Toque na logo:** os objetos em órbita se espalham e voltam.
- **Seguir o mouse:** a câmera do início, os cards e o chaveiro se inclinam conforme o mouse.
- **Imprimir rolando:** na seção de impressão, rolar a página sobe o bico camada por camada, de 0 a 240. Dá para trocar o modelo (gatinho, polvo ou monge) e a cor do filamento no meio da impressão.
- **Puxar a cordinha:** em "Brilha no escuro", puxar ou tocar na cordinha apaga a luz. A página escurece e o dragão e os gatinhos acendem em verde e azul.
- **Montar o chaveiro:** o nome digitado vira 3D na hora, com a cor da base e das letras escolhidas. O botão copia o pedido pronto e abre a conversa no Instagram.
- **Títulos impressos:** os títulos aparecem de baixo para cima, como camadas, com a luz do bico passando.
- **Abertura:** a logo é impressa camada por camada antes do site entrar.
- **Fio de filamento no cursor:** no computador, o mouse deixa um rastro colorido.
- **Faixa de produtos:** a faixa roxa corre mais rápido quando a página rola mais rápido.
- **Fio dos passos:** em "Como encomendar", um fio de filamento se desenha conforme a rolagem.

Quem ativa a opção de reduzir movimento no sistema vê o site sem as animações automáticas.

## Telas do computador

![Início com a logo em 3D](docs/prints/inicio.jpg)

| | |
|---|---|
| ![Impressora 3D com o gatinho pronto](docs/prints/impressao.jpg) | ![Cards dos gatinhos e do dragão](docs/prints/criacoes.jpg) |
| ![Dragão e gatinhos brilhando no escuro](docs/prints/noite.jpg) | ![Chaveiro em 3D com o nome Lucas](docs/prints/chaveiro.jpg) |

## Rodando no computador

Precisa do [Node.js](https://nodejs.org/) 20 ou mais novo.

```bash
npm install
npm run dev
```

O site abre em `http://localhost:5173`. Para gerar a versão de publicação:

```bash
npm run build
```

O resultado fica na pasta `dist`, pronta para a Vercel (onde o site está hoje), Netlify, Cloudflare Pages ou qualquer hospedagem estática. Use `npm run build` como comando e `dist` como pasta de saída.

## Onde mudar as coisas

| O quê | Onde |
|---|---|
| Instagram, peças do catálogo e cores de filamento | [`src/lib/shop.ts`](src/lib/shop.ts) |
| Textos e seções | [`src/App.tsx`](src/App.tsx) |
| Cabeçalho e menu | [`src/components/header.tsx`](src/components/header.tsx) |
| Modelos 3D | [`src/three/models.ts`](src/three/models.ts) |
| Cenas, luzes e câmeras | [`src/three/stages.ts`](src/three/stages.ts) |
| Motor que desenha as cenas | [`src/three/engine.ts`](src/three/engine.ts) |
| Cores e fontes | [`src/index.css`](src/index.css) |

A fonte 3D do chaveiro é gerada por [`scripts/font3d.py`](scripts/font3d.py).

## Tecnologia

- [React](https://react.dev/), [Vite](https://vite.dev/) e [Tailwind CSS](https://tailwindcss.com/)
- [three.js](https://threejs.org/) para os objetos 3D
- [Motion](https://motion.dev/) para as animações
- Componentes adaptados de [21st.dev](https://21st.dev/): *Scroll Based Velocity* e *Tilt Card*

---

<p align="center">Desenvolvido por <a href="https://cassidori.dev">cassidori.dev</a></p>
