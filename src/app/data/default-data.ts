import type { AppData, Category } from './models';
import { defaultShortcuts } from './shortcuts';

const PREDEFINED: Pick<Category, 'id' | 'name' | 'icon' | 'color' | 'description'>[] = [
  {
    id: 'housing',
    name: 'Piso',
    icon: 'home',
    color: 1,
    description: 'Alquiler, luz, agua, internet; o un gasto general (ej. 350 € por todo).',
  },
  {
    id: 'groceries',
    name: 'Supermercado',
    icon: 'food',
    color: 2,
    description: 'Comida, limpieza u hogar en Mercadona, Spar, Consum, Charter…',
  },
  {
    id: 'transport',
    name: 'Transporte',
    icon: 'transport',
    color: 3,
    description: 'MetroValencia, Renfe…',
  },
  {
    id: 'leisure',
    name: 'Ocio',
    icon: 'leisure',
    color: 4,
    description: 'Caprichos, comidas fuera, fiesta, juegos…',
  },
  {
    id: 'sporadic',
    name: 'Esporádicos',
    icon: 'other',
    color: 5,
    description: 'Un ventilador; cualquier cosa no prevista.',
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
    settings: { currency: 'EUR', name: '', welcomed: false, reduceMotion: false },
    categories,
    shortcuts: defaultShortcuts(categories),
    expenses: [],
    limits: [],
  };
}
