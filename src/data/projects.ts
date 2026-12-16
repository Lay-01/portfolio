export interface Project {
  id: string
  title: string
  category: string
  description: string
  overview: string
  problem: string
  features: string[]
  stack: string[]
  approach: string
  image: string | null
  liveDemo: string | null
  sourceCode: string | null
}

export const projectCategories: string[] = ['All', 'Web Applications', 'AI & Automation']

export const projects: Project[] = [
  {
    id: 'proj_1',
    title: 'Full-Stack Web Development',
    category: 'Web Applications',
    description:
      'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.',
    overview:
      'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.',
    problem: 'Need for scalable web applications with clean UI, robust functionality and real-world impact.',
    features: [
      'Responsive layouts with Flexbox and Grid',
      'Dynamic server scripting with PHP',
      'MySQL database integration',
      'Cross-browser compatible interfaces',
    ],
    stack: ['HTML5', 'CSS Grid', 'JavaScript', 'PHP', 'MySQL'],
    approach: 'Semantic HTML, responsive CSS, and JavaScript for interactive functionality.',
    image: null,
    liveDemo: null,
    sourceCode: null,
  },
  {
    id: 'proj_2',
    title: 'Artificial Intelligence Solutions',
    category: 'AI & Automation',
    description:
      'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.',
    overview:
      'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.',
    problem: 'Automating repetitive tasks and exploring data-driven decision making with Python.',
    features: ['Python automation scripts', 'Data analysis workflows', 'Prompt engineering'],
    stack: ['Python', 'AI Systems', 'Data Analysis', 'GPT Models'],
    approach: 'Python scripting and object-oriented data structures for practical AI solutions.',
    image: null,
    liveDemo: null,
    sourceCode: null,
  },
]
