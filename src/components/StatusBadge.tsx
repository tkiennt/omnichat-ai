import { AlertCircle, Bot, Clock, UserCheck } from 'lucide-react';
import { ConversationStatus } from '../types/omnichat';

interface StatusBadgeProps {
  status: ConversationStatus;
}

const STATUS_MAP: Record<
  ConversationStatus,
  {
    label: string;
    classes: string;
    icon: typeof Clock;
  }
> = {
  unanswered: {
    label: 'Chưa phản hồi',
    classes: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    icon: Clock,
  },
  ai_replied: {
    label: 'AI đã trả lời',
    classes: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
    icon: Bot,
  },
  waiting_staff: {
    label: 'Chờ nhân viên',
    classes: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]',
    icon: AlertCircle,
  },
  staff_replied: {
    label: 'Nhân viên đã trả lời',
    classes: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    icon: UserCheck,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_MAP[status];
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
