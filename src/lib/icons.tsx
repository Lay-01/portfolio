import * as React from 'react'
import {
  User,
  Layers,
  Folder,
  Briefcase,
  Trophy,
  Award,
  Mail,
  Send,
  Linkedin,
  Github,
  Globe,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Lock,
  Link,
  Download,
  ChevronRight,
  ChevronLeft,
  X,
  Search,
  Menu,
  X as Close,
  Image as ImageIcon,
  FileText,
  BarChart3,
  Cpu,
  Code,
  GraduationCap,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sun,
  Moon,
  ExternalLink,
} from 'lucide-react'

export const ICON_STROKE_WIDTH = 1.5

export const ICON_SIZES = {
  nav: 18,
  inline: 16,
  chip: 14,
  small: 13,
  display: 24,
} as const

export const ICON_MAP: Record<string, React.ElementType> = {
  user: User,
  layers: Layers,
  folder: Folder,
  briefcase: Briefcase,
  trophy: Trophy,
  award: Award,
  mail: Mail,
  send: Send,
  linkedin: Linkedin,
  github: Github,
  globe: Globe,
  phone: Phone,
  'map-pin': MapPin,
  calendar: Calendar,
  building: Building2,
  lock: Lock,
  'link-external': Link,
  download: Download,
  'chevron-right': ChevronRight,
  'chevron-left': ChevronLeft,
  x: X,
  search: Search,
  menu: Menu,
  close: Close,
  image: ImageIcon,
  'file-text': FileText,
  'bar-chart-3': BarChart3,
  cpu: Cpu,
  code: Code,
  'graduation-cap': GraduationCap,
  'shield-alert': ShieldAlert,
  'refresh-cw': RefreshCw,
  'check-circle-2': CheckCircle2,
  'alert-circle': AlertCircle,
  loader2: Loader2,
  sun: Sun,
  moon: Moon,
  'external-link': ExternalLink,
}

export function getIcon(name: string | undefined): React.ElementType {
  if (!name) return Code
  return ICON_MAP[name] ?? Code
}

interface IconProps {
  name: string
  size?: keyof typeof ICON_SIZES | number
  className?: string
}

export function Icon({ name, size = 'inline', className }: IconProps) {
  const Comp = getIcon(name)
  const resolvedSize = typeof size === 'number' ? size : ICON_SIZES[size]
  return (
    <Comp
      size={resolvedSize}
      strokeWidth={ICON_STROKE_WIDTH}
      className={className}
      aria-hidden="true"
    />
  )
}
