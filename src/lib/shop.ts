// Dados da loja: edite aqui para mudar contato e catálogo.
export const INSTAGRAM_USER = 'universo_da_imaginacao_3d'
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_USER}/`
export const INSTAGRAM_DM = `https://ig.me/m/${INSTAGRAM_USER}`

export const FILAMENTS = [
  { name: 'Água', hex: '#35c9bd' },
  { name: 'Violeta', hex: '#7a4df0' },
  { name: 'Rosa', hex: '#ee3f77' },
  { name: 'Laranja', hex: '#ff9a26' },
  { name: 'Azul', hex: '#2fa8e6' },
  { name: 'Branco', hex: '#f2f0ff' },
]
export type Filament = (typeof FILAMENTS)[number]

export type ProductId = 'cat' | 'dragon' | 'octopus' | 'mug' | 'keys' | 'monk'
export const PRODUCTS: { id: ProductId; name: string; text: string; tag: string; color: string }[] = [
  { id: 'cat', name: 'Mini gatinhos fantasmas', text: 'Um mais fofo que o outro. Deixe perto da luz, apague tudo e eles acendem sozinhos.', tag: 'Brilha no escuro', color: '#3b9fe0' },
  { id: 'dragon', name: 'Dragão articulado', text: 'Cada elo se mexe. Enrola, estica e faz pose na sua mesa.', tag: 'Articulado', color: '#2f62e6' },
  { id: 'octopus', name: 'Polvo articulado', text: 'Oito tentáculos soltinhos que não dá para parar de mexer.', tag: 'Articulado', color: '#7a4df0' },
  { id: 'mug', name: 'Caneca porta-lata', text: 'A lata encaixa dentro, a alça fica por fora. Nas cores e no tema que você escolher.', tag: 'Personalizável', color: '#d93a78' },
  { id: 'keys', name: 'Chaveiros', text: 'Estrelas, naves, nomes e o que mais couber no seu molho de chaves.', tag: 'Personalizável', color: '#e8772a' },
  { id: 'monk', name: 'Monge da calma', text: 'Um bebê em meditação para a estante, o jardim ou o cantinho do incenso.', tag: 'Decoração', color: '#1f8f88' },
]
