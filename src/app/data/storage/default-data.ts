import type { AppData, Category } from '../models';
import { defaultShortcuts } from '../categories/shortcuts';

const PREDEFINED: Pick<Category, 'id' | 'name' | 'icon' | 'color' | 'description'>[] = [
  {
    id: 'housing',
    name: 'Piso',
    icon: 'home',
    color: 1,
    description: 'Alquiler, luz, agua e internet.',
  },
  {
    id: 'groceries',
    name: 'Supermercado',
    icon: 'food',
    color: 2,
    description: 'Súper, limpieza y hogar.',
  },
  {
    id: 'transport',
    name: 'Transporte',
    icon: 'transport',
    color: 3,
    description: 'Metro, bus, tren, gasolina…',
  },
  {
    id: 'leisure',
    name: 'Ocio',
    icon: 'leisure',
    color: 4,
    description: 'Caprichos, comidas fuera, fiesta…',
  },
  {
    id: 'sporadic',
    name: 'Esporádicos',
    icon: 'other',
    color: 5,
    description: 'Imprevistos y cosas sueltas.',
  },
];

export function createDefaultData(): AppData {
  const categories = PREDEFINED.map((category) => ({
    ...category,
    predefined: true,
    archived: false,
  }));
  return {
    version: 1,
    settings: {
      currency: 'EUR',
      name: '',
      welcomed: false,
      reduceMotion: false,
      theme: 'dark',
      monthStartDay: 1,
      moneyFormat: 'comma',
    },
    categories,
    shortcuts: defaultShortcuts(categories),
    expenses: [],
    limits: [],
  };
}
