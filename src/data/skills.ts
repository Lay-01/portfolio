export type SkillCategory =
  | 'Frontend Development'
  | 'Backend Development'
  | 'Databases'
  | 'Programming Languages'
  | 'Development Tools'
  | 'UI/UX and Design'
  | 'Professional Skills'

export interface Skill {
  id: string
  name: string
  category: SkillCategory
  icon: string
}

export const skillCategories: SkillCategory[] = [
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Programming Languages',
  'Development Tools',
  'UI/UX and Design',
  'Professional Skills',
]

export const skills: Skill[] = [
  { id: 'sk_1', name: 'HTML5', category: 'Frontend Development', icon: 'layout' },
  { id: 'sk_2', name: 'CSS3', category: 'Frontend Development', icon: 'palette' },
  { id: 'sk_3', name: 'JavaScript', category: 'Frontend Development', icon: 'braces' },
  { id: 'sk_4', name: 'Responsive Design', category: 'Frontend Development', icon: 'smartphone' },
  { id: 'sk_5', name: 'PHP', category: 'Backend Development', icon: 'server' },
  { id: 'sk_6', name: 'MySQL', category: 'Databases', icon: 'database' },
  { id: 'sk_7', name: 'Python', category: 'Programming Languages', icon: 'terminal' },
  { id: 'sk_8', name: 'Java', category: 'Programming Languages', icon: 'coffee' },
  { id: 'sk_9', name: 'Prompt Engineering', category: 'Professional Skills', icon: 'sparkles' },
  { id: 'sk_10', name: 'Canva Design', category: 'UI/UX and Design', icon: 'pen-tool' },
]

export const skillsByCategory = (category: SkillCategory): Skill[] =>
  skills.filter((s) => s.category === category)
