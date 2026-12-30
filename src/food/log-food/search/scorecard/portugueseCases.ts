import { Category, type SearchCase } from './searchCase';

const { Everyday, MultiWord, Plural, Accent, Brand, HalfTyped, Typo } =
  Category;

export const portugueseCases: SearchCase[] = [
  { q: 'ovo', category: Everyday, expect: ['Ovo'] },
  { q: 'banana', category: Everyday, expect: ['Banana'] },
  { q: 'leite', category: Everyday, expect: ['Leite'] },
  { q: 'arroz', category: Everyday, expect: ['Arroz · branco, cozido'] },
  {
    q: 'frango',
    category: Everyday,
    expect: ['Peito de frango'],
    within: 3,
  },
  {
    q: 'queijo',
    category: Everyday,
    expect: ['Queijo cheddar', 'Muçarela', 'Queijo fresco'],
    within: 3,
  },
  { q: 'refrigerante', category: Everyday, expect: ['Refrigerante · de cola'] },
  { q: 'cenoura', category: Everyday, expect: ['Cenouras'] },
  { q: 'mussarela', category: Everyday, expect: ['Muçarela'] },

  { q: 'peito de frango', category: MultiWord, expect: ['Peito de frango'] },
  {
    q: 'arroz branco',
    category: MultiWord,
    expect: ['Arroz · branco, cozido'],
  },
  { q: 'suco de laranja', category: MultiWord, expect: ['Suco de laranja'] },
  { q: 'batata doce', category: MultiWord, expect: ['Batata-doce'] },
  { q: 'pao de queijo', category: MultiWord, expect: ['Pão de queijo'] },
  {
    q: 'pao frances',
    category: MultiWord,
    expect: ['Pão · francês ou de viena'],
  },
  { q: 'ovo mexido', category: MultiWord, expect: ['Ovo · mexido'] },
  {
    q: 'batata frita',
    category: MultiWord,
    expect: ['Batata frita'],
    within: 3,
  },
  {
    q: 'leite desnatado',
    category: MultiWord,
    expect: ['Leite desnatado'],
    within: 3,
  },

  { q: 'ovos', category: Plural, expect: ['Ovo'] },
  { q: 'paes', category: Plural, expect: ['Pão'] },
  { q: 'morango', category: Plural, expect: ['Morangos'] },
  { q: 'limoes', category: Plural, expect: ['Limão'] },

  { q: 'maca', category: Accent, expect: ['Maçã'] },
  { q: 'pao', category: Accent, expect: ['Pão'] },
  { q: 'cafe', category: Accent, expect: ['Café'] },
  { q: 'feijao preto', category: Accent, expect: ['Feijão-preto'] },
  { q: 'salmao', category: Accent, expect: ['Salmão'] },
  { q: 'macarrao', category: Accent, expect: ['Macarrão'] },

  {
    q: 'leite ninho',
    category: Brand,
    expect: ['@ninho'],
    every: 3,
    off: 'pt:leite ninho',
  },
  {
    q: 'guaraná antarctica',
    category: Brand,
    expect: ['@antarctica'],
    every: 3,
    off: 'pt:guaraná antarctica',
  },
  {
    q: 'biscoito passatempo',
    category: Brand,
    expect: ['@passatempo'],
    every: 3,
    off: 'pt:biscoito passatempo',
  },

  { q: 'banan', category: HalfTyped, expect: ['Banana'] },
  { q: 'moran', category: HalfTyped, expect: ['Morangos'] },
  { q: 'abaca', category: HalfTyped, expect: ['Abacate', 'Abacaxi'] },
  { q: 'iogur', category: HalfTyped, expect: ['Iogurte', 'Iogurte grego'] },

  { q: 'brocoli', category: Typo, expect: ['Brócolis'], within: 3 },
  {
    q: 'broculis',
    category: Typo,
    expect: ['Brócolis'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'cenora',
    category: Typo,
    expect: ['Cenouras'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'yogurte',
    category: Typo,
    expect: ['Iogurte'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'mandioka',
    category: Typo,
    expect: ['Mandioca'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'melancya',
    category: Typo,
    expect: ['Melancia'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  { q: 'coca cola', category: Everyday, expect: ['Refrigerante · de cola'] },
  { q: 'donut', category: Everyday, expect: ['Rosquinha'] },
  { q: 'pure de batata', category: MultiWord, expect: ['Purê de batata'] },
  { q: 'arroz frito', category: MultiWord, expect: ['Arroz frito'] },
  { q: 'leite integral', category: MultiWord, expect: ['Leite integral'] },
  {
    q: 'leite',
    category: MultiWord,
    expect: ['Leite integral'],
    within: 3,
  },
  { q: 'leite inteiro', category: MultiWord, expect: ['Leite integral'] },
  { q: 'leite sem gordura', category: MultiWord, expect: ['Leite desnatado'] },
  { q: 'pudim de arroz', category: MultiWord, expect: ['Arroz-doce'] },
];
