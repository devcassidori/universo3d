<p align="center">
  <img src="public/img/logo-256.webp" alt="Logo Universo da Imaginação 3D" width="160" />
</p>

<h1 align="center">Universo da Imaginação 3D</h1>

<p align="center">
  Site da loja <a href="https://www.instagram.com/universo_da_imaginacao_3d/">@universo_da_imaginacao_3d</a>: peças criativas e personalizadas em impressão 3D.<br />
  Objetos 3D interativos, animações e layout pensado para celular, tablet e desktop.
</p>

![Início do site com a logo em 3D cercada por carretéis, engrenagem e cubos](docs/prints/inicio.jpg)

## O que tem no site

| | |
|---|---|
| **Início** | A logo vira um medalhão 3D. Dá para girar arrastando, e um toque espalha os objetos em órbita. |
| **Role a página e imprima** | Uma impressora 3D imprime a peça conforme a página rola. O visitante escolhe o modelo e a cor do filamento. |
| **Criações** | Seis peças em 3D para girar: gatinhos fantasmas, dragão e polvo articulados, caneca porta-lata, chaveiros e monge. |
| **Brilha no escuro** | Ao puxar a cordinha, a luz apaga e as peças acendem. |
| **Seu chaveiro** | O visitante digita o nome, vê o chaveiro em 3D, copia o pedido e abre a conversa no Instagram. |
| **Como encomendar** | Quatro passos, ligados por um fio de filamento que se desenha com a rolagem. |

### Impressão por rolagem
![Impressora 3D com o gatinho fantasma pronto na mesa](docs/prints/impressao.jpg)

### Criações
![Cards com os gatinhos fantasmas e o dragão articulado em 3D](docs/prints/criacoes.jpg)

### Brilha no escuro
![Dragão verde e gatinhos azuis brilhando com a luz apagada](docs/prints/noite.jpg)

### Chaveiro personalizado
![Prévia 3D do chaveiro com o nome Lucas e as opções de cor](docs/prints/chaveiro.jpg)

### No celular
<p>
  <img src="docs/prints/celular-inicio.jpg" alt="Início do site no celular" width="300" />
  &nbsp;
  <img src="docs/prints/celular-menu.jpg" alt="Menu aberto no celular" width="300" />
</p>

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

O resultado fica na pasta `dist`, pronta para Vercel, Netlify, Cloudflare Pages ou qualquer hospedagem estática. Nessas plataformas, use `npm run build` como comando e `dist` como pasta de saída.

## Onde mudar as coisas

| O quê | Onde |
|---|---|
| Instagram, peças do catálogo e cores de filamento | [`src/lib/shop.ts`](src/lib/shop.ts) |
| Textos e seções | [`src/App.tsx`](src/App.tsx) |
| Cabeçalho e menu | [`src/components/header.tsx`](src/components/header.tsx) |
| Modelos 3D | [`src/three/models.ts`](src/three/models.ts) |
| Cenas, luzes e câmeras | [`src/three/stages.ts`](src/three/stages.ts) |
| Cores e fontes | [`src/index.css`](src/index.css) |

A fonte 3D do chaveiro é a Montserrat, a mesma da logo, convertida por [`scripts/font3d.py`](scripts/font3d.py).

## Tecnologia

- [React](https://react.dev/), [Vite](https://vite.dev/) e [Tailwind CSS](https://tailwindcss.com/)
- [three.js](https://threejs.org/): todos os modelos são feitos em código, sem arquivos 3D externos. Um único contexto WebGL desenha todas as cenas.
- [Motion](https://motion.dev/) para as animações
- Componentes adaptados de [21st.dev](https://21st.dev/): *Scroll Based Velocity* e *Tilt Card*

O site respeita a opção de reduzir movimento do sistema. Em aparelhos lentos, a resolução do 3D baixa sozinha.

---

<p align="center">Desenvolvido por <a href="https://cassidori.dev">cassidori.dev</a></p>
