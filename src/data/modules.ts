import { Activity, BookOpen, ClipboardCheck, FlaskConical, LibraryBig, MessagesSquare } from 'lucide-react'

export const modules = [
  { name: 'EconLearn', nav: 'Learn Economics', path: '/learn', icon: BookOpen, description: 'Study structured courses with practical Nigerian examples and clear explanations.' },
  { name: 'EconLab', nav: 'EconLab', path: '/lab', icon: FlaskConical, description: 'Run experiments on scarcity, demand and supply, market equilibrium, and price elasticity.' },
  { name: 'EconPrep', nav: 'EconPrep', path: '/prep', icon: ClipboardCheck, description: 'Practise course and topic questions with explanations and targeted revision.' },
  { name: 'EconPulse', nav: 'EconPulse', path: '/pulse', icon: Activity, description: 'Connect economic theory to Nigerian indicators and policy decisions.' },
  { name: 'EconConnect', nav: 'Community', path: '/community', icon: MessagesSquare, description: 'Discuss coursework, compare explanations, and find study partners.' },
  { name: 'EconLibrary', nav: 'Library', path: '/library', icon: LibraryBig, description: 'Find course notes, study guides, and recommended readings in one place.' },
]
