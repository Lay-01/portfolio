import { projects } from './projects'
import { certificates } from './certificates'
import { experience } from './experience'

export const stats = {
  projects: projects.length,
  internships: experience.filter((e) => e.type.toLowerCase().includes('intern')).length,
  certificates: certificates.length,
}
