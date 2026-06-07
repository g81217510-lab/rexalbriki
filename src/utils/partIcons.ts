import {
  Car,
  Cog,
  Disc3,
  Droplet,
  Package,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export function getPartIcon(categoryId: string | undefined): LucideIcon {
  switch (categoryId) {
    case 'cat-engine':
      return Cog
    case 'cat-brakes':
      return Disc3
    case 'cat-electrical':
      return Zap
    case 'cat-oils':
      return Droplet
    case 'cat-body':
      return Car
    default:
      return Package
  }
}

