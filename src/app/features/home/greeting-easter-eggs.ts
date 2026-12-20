// Easter egg: some names get their own greeting phrases, added to the usual ones (so they show up now and then).
// To add someone, add a group: `names` are written lowercase and without `@` (the typed name is
// normalized before comparing), `phrases` use `{n}` for the name. A group with no phrases changes nothing:
// the person only gets the usual greetings until their phrases are written.
export interface EasterEggGroup {
  names: readonly string[];
  phrases: readonly string[];
}

export const EASTER_EGGS: readonly EasterEggGroup[] = [
  {
    names: ['ilymaiki'],
    phrases: ['Usuario equivocado', 'Me da que no eres el verdadero {n}'],
  },

  {
    names: ['nekan', 'neklock'],
    phrases: ['Hola papu', '¿Crees que algún día te ganará Mario?', 'Te quiero papu'],
  },

  {
    names: ['nepro', 'nepro_todo'],
    phrases: ['Qué marica tú', 'Hola, Neprete', 'Instálate ilyOs va', '¿Ganas de GTA VI RP?'],
  },

  {
    names: ['elmachote97'],
    phrases: [
      '¿Crees que llegaremos a vernos en aquella playa?',
      'Suerte en la carrera papu',
      'Hot-Marat en 2019, tenías que estar ahí para vivirlo',
    ],
  },
];

export function normalizeEasterEggName(name: string): string {
  return name.trim().replace(/^@+/, '').toLowerCase();
}

export function easterEggPhrases(name: string): readonly string[] {
  const key = normalizeEasterEggName(name);
  const group = EASTER_EGGS.find((g) => g.names.includes(key));
  return group?.phrases ?? [];
}
