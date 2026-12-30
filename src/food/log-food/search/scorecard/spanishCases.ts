import { Category, type SearchCase } from './searchCase';

const { Everyday, MultiWord, Plural, Accent, Brand, HalfTyped, Typo } =
  Category;

export const spanishCases: SearchCase[] = [
  { q: 'huevo', category: Everyday, expect: ['Huevo'] },
  { q: 'manzana', category: Everyday, expect: ['Manzana'] },
  { q: 'leche', category: Everyday, expect: ['Leche'] },
  { q: 'pan', category: Everyday, expect: ['Pan'] },
  { q: 'arroz', category: Everyday, expect: ['Arroz · blanco, cocido'] },
  {
    q: 'pollo',
    category: Everyday,
    expect: ['Pechuga de pollo'],
    within: 3,
  },
  {
    q: 'queso',
    category: Everyday,
    expect: ['Queso cheddar', 'Queso mozzarella', 'Queso fresco'],
    within: 3,
  },
  { q: 'refresco', category: Everyday, expect: ['Refresco · de cola'] },
  { q: 'palta', category: Everyday, expect: ['Aguacate'] },
  { q: 'jitomate', category: Everyday, expect: ['Tomates'] },

  { q: 'pechuga de pollo', category: MultiWord, expect: ['Pechuga de pollo'] },
  {
    q: 'arroz blanco',
    category: MultiWord,
    expect: ['Arroz · blanco, cocido'],
  },
  { q: 'jugo de naranja', category: MultiWord, expect: ['Jugo de naranja'] },
  { q: 'aceite de oliva', category: MultiWord, expect: ['Aceite de oliva'] },
  { q: 'huevo revuelto', category: MultiWord, expect: ['Huevo · revuelto'] },
  {
    q: 'tortilla de maiz',
    category: MultiWord,
    expect: ['Tortilla · de maíz'],
  },
  {
    q: 'papas fritas',
    category: MultiWord,
    expect: ['Papas fritas'],
    within: 3,
  },
  {
    q: 'leche descremada',
    category: MultiWord,
    expect: ['Leche descremada'],
    within: 3,
  },

  { q: 'huevos', category: Plural, expect: ['Huevo'] },
  { q: 'limones', category: Plural, expect: ['Limón'] },
  { q: 'platanos', category: Plural, expect: ['Plátano · crudo'] },
  {
    q: 'frijoles',
    category: Plural,
    expect: ['Frijoles negros', 'Frijoles'],
    within: 3,
  },

  { q: 'platano', category: Accent, expect: ['Plátano'] },
  { q: 'cafe', category: Accent, expect: ['Café'] },
  { q: 'atun', category: Accent, expect: ['Atún'] },
  { q: 'limon', category: Accent, expect: ['Limón'] },
  { q: 'pina', category: Accent, expect: ['Piña'] },
  { q: 'brocoli', category: Accent, expect: ['Brócoli'] },

  {
    q: 'leche alpura',
    category: Brand,
    expect: ['@alpura'],
    every: 3,
    off: 'es:leche alpura',
  },
  {
    q: 'galletas marias',
    category: Brand,
    expect: ['@maría', '@marías'],
    every: 3,
    off: 'es:galletas marías',
  },
  {
    q: 'yogur danone',
    category: Brand,
    expect: ['@danone'],
    every: 3,
    off: 'es:yogur danone',
  },

  { q: 'platan', category: HalfTyped, expect: ['Plátano'] },
  { q: 'manzan', category: HalfTyped, expect: ['Manzana'] },
  { q: 'pech', category: HalfTyped, expect: ['Pechuga de pollo'] },
  { q: 'aguaca', category: HalfTyped, expect: ['Aguacate'] },

  {
    q: 'brocolli',
    category: Typo,
    expect: ['Brócoli'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'agucate',
    category: Typo,
    expect: ['Aguacate'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'zanaoria',
    category: Typo,
    expect: ['Zanahorias'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'sanahoria',
    category: Typo,
    expect: ['Zanahorias'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'serveza',
    category: Typo,
    expect: ['Cerveza'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'abocado',
    category: Typo,
    expect: ['Aguacate'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  {
    q: 'espageti',
    category: Typo,
    expect: ['Espagueti'],
    within: 3,
    miss: 'no spelling tolerance: nothing on the phone',
  },
  { q: 'coca cola', category: Everyday, expect: ['Refresco · de cola'] },
  { q: 'dona', category: Everyday, expect: ['Dona'] },
  { q: 'pure de papa', category: MultiWord, expect: ['Puré de papa'] },
  { q: 'arroz frito', category: MultiWord, expect: ['Arroz frito'] },
  { q: 'leche entera', category: MultiWord, expect: ['Leche entera'] },
  {
    q: 'leche deslactosada',
    category: MultiWord,
    expect: ['Leche deslactosada'],
  },
  { q: 'arroz con leche', category: MultiWord, expect: ['Arroz con leche'] },
];
