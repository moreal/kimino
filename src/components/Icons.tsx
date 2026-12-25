import { dynamic } from '@solidjs/web';
import ArrowLeft from '@lucide/solid/icons/arrow-left';
import ArrowRight from '@lucide/solid/icons/arrow-right';
import ArrowUp from '@lucide/solid/icons/arrow-up';
import Bookmark from '@lucide/solid/icons/bookmark';
import ChevronRight from '@lucide/solid/icons/chevron-right';
import CircleQuestionMark from '@lucide/solid/icons/circle-question-mark';
import CornerDownRight from '@lucide/solid/icons/corner-down-right';
import Ellipsis from '@lucide/solid/icons/ellipsis';
import ExternalLink from '@lucide/solid/icons/external-link';
import FileText from '@lucide/solid/icons/file-text';
import Funnel from '@lucide/solid/icons/funnel';
import Globe from '@lucide/solid/icons/globe';
import Heart from '@lucide/solid/icons/heart';
import House from '@lucide/solid/icons/house';
import Image from '@lucide/solid/icons/image';
import Lock from '@lucide/solid/icons/lock';
import LogOut from '@lucide/solid/icons/log-out';
import Mail from '@lucide/solid/icons/mail';
import MessageCircle from '@lucide/solid/icons/message-circle';
import MessagesSquare from '@lucide/solid/icons/messages-square';
import Moon from '@lucide/solid/icons/moon';
import AudioLines from '@lucide/solid/icons/audio-lines';
import Pencil from '@lucide/solid/icons/pencil';
import Plus from '@lucide/solid/icons/plus';
import RefreshCw from '@lucide/solid/icons/refresh-cw';
import Repeat from '@lucide/solid/icons/repeat-2';
import Rows from '@lucide/solid/icons/rows-3';
import Search from '@lucide/solid/icons/search';
import Sparkles from '@lucide/solid/icons/sparkles';
import Trash from '@lucide/solid/icons/trash';
import TriangleAlert from '@lucide/solid/icons/triangle-exclamation-point';
import User from '@lucide/solid/icons/user';
import Video from '@lucide/solid/icons/video';
import X from '@lucide/solid/icons/x';
import { cn } from '~/lib/utils';

/** What each icon means here, drawn by Lucide, the icon set SolidUI uses. */
const icons = {
  home: House,
  reply: MessageCircle,
  person: User,
  bookmark: Bookmark,
  search: Search,
  refresh: RefreshCw,
  heart: Heart,
  repeat: Repeat,
  'chat-stack': MessagesSquare,
  'corner-down-right': CornerDownRight,
  external: ExternalLink,
  close: X,
  plus: Plus,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'chevron-right': ChevronRight,
  'log-out': LogOut,
  globe: Globe,
  sparkle: Sparkles,
  warning: TriangleAlert,
  rows: Rows,
  more: Ellipsis,
  filter: Funnel,
  moon: Moon,
  lock: Lock,
  envelope: Mail,
  question: CircleQuestionMark,
  pencil: Pencil,
  trash: Trash,
  image: Image,
  video: Video,
  audio: AudioLines,
  document: FileText,
};

export type IconName = keyof typeof icons;

/** Every icon in declaration order; the stories list the set from here. */
export const ICON_NAMES = Object.keys(icons) as IconName[];

/** Decorative: every button that shows one alone carries hidden or aria-label text. */
export default function Icon(props: { name: IconName; filled?: boolean; class?: string }) {
  const Shape = dynamic(() => icons[props.name]);
  return (
    <Shape
      class={cn('size-4 shrink-0', props.class)}
      fill={props.filled ? 'currentColor' : 'none'}
      aria-hidden="true"
    />
  );
}
