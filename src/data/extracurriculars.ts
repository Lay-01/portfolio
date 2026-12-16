export interface Extracurricular {
  id: string
  title: string
  description: string
  media: string | null
  mediaType: 'image' | 'icon'
  iconName: string | null
  link: string | null
}

export const extracurriculars: Extracurricular[] = [
  {
    id: 'ex_1',
    title: 'Elocution',
    description:
      'Confident public speaking with clear diction and persuasive delivery; regularly perform prepared speeches and extemporaneous talks that engage listeners.',
    media: '/images/elocution.jfif',
    mediaType: 'image',
    iconName: null,
    link: null,
  },
  {
    id: 'ex_2',
    title: 'Debate',
    description:
      'Skilled in research, quick rebuttals, and structured argument-building, with experience in competitive and friendly debate formats.',
    media: '/images/debate.jfif',
    mediaType: 'image',
    iconName: null,
    link: null,
  },
  {
    id: 'ex_3',
    title: 'Theatre',
    description:
      'Collaborative actor and stage contributor with practice in character work, stagecraft, and improvisation to bring stories to life.',
    media: '/images/theatre.jfif',
    mediaType: 'image',
    iconName: null,
    link: null,
  },
  {
    id: 'ex_4',
    title: 'Guitar',
    description:
      'Self-taught guitarist who enjoys composing, accompanying vocals, and exploring different musical styles.',
    media: null,
    mediaType: 'icon',
    iconName: 'guitar',
    link: null,
  },
  {
    id: 'ex_5',
    title: 'Poetry Recitation',
    description:
      'Expressive recitations that emphasize rhythm and emotional nuance to connect with audiences.',
    media: '/images/poetry.jfif',
    mediaType: 'image',
    iconName: null,
    link: null,
  },
]
