import type { SVGProps } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Book,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code,
  Code2,
  Copy,
  Database,
  Eye,
  ExternalLink,
  File,
  FlaskConical,
  Filter,
  GitBranch,
  Info,
  Layers,
  Lock,
  Mail,
  Menu,
  Moon,
  Monitor,
  Network,
  Radar,
  Search,
  Shapes,
  Shield,
  Sparkles,
  Sun,
  Target,
  Terminal,
  User,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Icon set, now backed by Lucide.
 *
 * The `IconName` union and the component's public API are unchanged, so every
 * call site keeps working — only the rendered artwork swaps from the previous
 * hand-drawn stroke set to Lucide (24x24, currentColor, 1.6 stroke to match
 * the established visual weight).
 *
 * Lucide removed brand glyphs (GitHub/LinkedIn) from its core package and no
 * companion brands package is published. The two brand icons therefore map to
 * the closest available Lucide glyphs (`Code2` for GitHub, `Briefcase` for
 * LinkedIn); the link label always carries the destination name, so the icon is
 * never the only signal of where a link goes.
 */
export type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up-right'
  | 'chevron-down'
  | 'chevron-right'
  | 'check'
  | 'close'
  | 'menu'
  | 'search'
  | 'filter'
  | 'copy'
  | 'mail'
  | 'github'
  | 'linkedin'
  | 'external'
  | 'code'
  | 'shield'
  | 'network'
  | 'radar'
  | 'alert'
  | 'book'
  | 'layers'
  | 'terminal'
  | 'file'
  | 'database'
  | 'spark'
  | 'target'
  | 'clock'
  | 'sun'
  | 'moon'
  | 'monitor'
  | 'blend'
  | 'info'
  | 'lock'
  | 'beaker'
  | 'git-branch'
  | 'eye'
  | 'user';

const iconMap: Record<IconName, LucideIcon> = {
  'arrow-right': ArrowRight,
  'arrow-left': ArrowLeft,
  'arrow-up-right': ArrowUpRight,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  check: Check,
  close: X,
  menu: Menu,
  search: Search,
  filter: Filter,
  copy: Copy,
  mail: Mail,
  github: Code2,
  linkedin: Briefcase,
  external: ExternalLink,
  code: Code,
  shield: Shield,
  network: Network,
  radar: Radar,
  alert: AlertTriangle,
  book: Book,
  layers: Layers,
  terminal: Terminal,
  file: File,
  database: Database,
  spark: Sparkles,
  target: Target,
  clock: Clock,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  blend: Shapes,
  info: Info,
  lock: Lock,
  beaker: FlaskConical,
  'git-branch': GitBranch,
  eye: Eye,
  user: User,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  title?: string;
}

export function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  const LucideIcon = iconMap[name];
  const labelled = Boolean(title);
  return (
    <LucideIcon
      size={size}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={labelled ? 'img' : 'presentation'}
      aria-hidden={labelled ? undefined : true}
      aria-label={labelled ? title : undefined}
      focusable="false"
      {...rest}
    />
  );
}
