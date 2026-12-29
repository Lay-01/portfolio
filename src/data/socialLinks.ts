export interface SocialLink {
  id: string
  name: string
  url: string
  label: string
}

export const socialLinks: SocialLink[] = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/lay-mankad/',
    label: 'linkedin.com/in/lay-mankad',
  },
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com/laymankad',
    label: 'github.com/laymankad',
  },
  {
    id: 'echai',
    name: 'eChai',
    url: 'https://echai.ventures/founders/lay-mankad',
    label: 'echai.ventures/founders/lay-mankad',
  },
  {
    id: 'website',
    name: 'Website',
    url: 'https://thesocialdev.co.in/',
    label: 'Social dev',
  },
]

export const contactLinks = {
  email: 'laymankad02@gmail.com',
  linkedin: 'https://www.linkedin.com/in/lay-mankad/',
  github: 'https://github.com/laymankad',
}
