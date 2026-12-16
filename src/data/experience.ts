export interface Experience {
  id: string
  company: string
  logo: string | null
  title: string
  type: string
  start: string
  end: string
  location: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
}

export const experience: Experience[] = []
