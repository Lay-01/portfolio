export interface Profile {
  name: string
  handle: string
  headline: string
  intro: string
  location: string
  email: string | null
  photo: string
  coverImage: string | null
  availability: string
  availabilityDetails: string
  openToWork: boolean
}

export interface Education {
  id: string
  degree: string
  field: string
  institution: string
  location: string
  dates: string
  status: string
  details: string[]
}

export const profile: Profile = {
  name: 'Lay Mankad',
  handle: '@laymankad',
  headline: 'MSc Computer Science (Full Stack Development)  |  Web Developer  |  UI/UX Enthusiast',
  intro:
    'I enjoy building scalable, user-centric web applications that combine thoughtful design, robust functionality and practical problem-solving.',
  location: 'Chennai, Tamil Nadu',
  email: 'laymankad02@gmail.com',
  photo: '/laymp.jpg',
  coverImage: null,
  availability: 'Open to Work',
  availabilityDetails: 'Full Stack · Frontend · Freelance',
  openToWork: true,
}

export const education: Education[] = [
  {
    id: 'edu_1',
    degree: 'MSc Computer Science',
    field: 'Full Stack Development',
    institution: 'Pursuing',
    location: '',
    dates: 'Present',
    status: 'Pursuing',
    details: ['Specializing in Full Stack Development'],
  },
  {
    id: 'edu_2',
    degree: 'Bachelor of Computer Applications (BCA)',
    field: '',
    institution: 'GLS University, Ahmedabad',
    location: 'Ahmedabad',
    dates: '',
    status: 'Completed',
    details: [],
  },
]
