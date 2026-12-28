import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Clock,
  MessageCircle,
  Plus,
  Timer,
  UserCheck,
} from 'lucide-react';
import { Conversation, Platform } from '../types/omnichat';
import { PlatformBadge } from './PlatformBadge';
import { StatusBadge } from './StatusBadge';

interface DashboardViewProps {
  conversations: Conversation[];
  onOpenConversation: (convId: string) => void;
  onFilterByPlatform: (platform: Platform) => void;
  onOpenSimulateModal: () => void;
}

export function DashboardView({
  conversations,
  onOpenConversation,
  onFilterByPlatform,
  onOpenSimulateModal,
}: DashboardViewProps) {
  const totalMessagesToday = conversations.reduce(
    (sum, c) => sum + c.messages.length,
    0
  );
  const unansweredList = conversations.filter((c) => c.status === 'unanswered');
  const aiHandledCount = conversations.filter(
    (c) => c.status === 'ai_replied'
  ).length;
  const waitingStaffList = conversations.filter(
    (c) => c.status === 'waiting_staff'
  );

  const respondedConversations = conversations.filter(
    (c) => typeof c.responseTimeSeconds === 'number'
  );
  const avgResponseSeconds =
    respondedConversations.length > 0
      ? Math.round(
          respondedConversations.reduce(
            (sum, c) => sum + (c.responseTimeSeconds || 0),
            0
          ) / respondedConversations.length
        )
      : 0;

  const platformStats: {
    platform: Platform;
    label: string;
    conversations: number;
    messages: number;
    unanswered: number;
    barColor: string;
  }[] = [
    {
      platform: 'facebook',
      label: 'Facebook Messenger',
      conversations: conversations.filter((c) => c.platform === 'facebook').length,
      messages: conversations
        .filter((c) => c.platform === 'facebook')
        .reduce((s, c) => s + c.messages.length, 0),
      unanswered: unansweredList.filter((c) => c.platform === 'facebook').length,
      barColor: 'bg-[#0284C7]',
    },
    {
      platform: 'instagram',
      label: 'Instagram Direct',
      conversations: conversations.filter((c) => c.platform === 'instagram').length,
      messages: conversations
        .filter((c) => c.platform === 'instagram')
        .reduce((s, c) => s + c.messages.length, 0),
      unanswered: unansweredList.filter((c) => c.platform === 'instagram').length,
      barColor: 'bg-[#6D28D9]',
    },
    {
      platform: 'tiktok',
      label: 'TikTok Shop Chat',
      conversations: conversations.filter((c) => c.platform === 'tiktok').length,
      messages: conversations
        .filter((c) => c.platform === 'tiktok')
        .reduce((s, c) => s + c.messages.length, 0),
      unanswered: unansweredList.filter((c) => c.platform === 'tiktok').length,
      barColor: 'bg-[#0F172A]',
    },
  ];

  const maxMessages = Math.max(...platformStats.map((p) => p.messages), 1);
  const priorityQueue = [...unansweredList, ...waitingStaffList];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Tổng quan vận hành hôm nay
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Số liệu cập nhật trực tiếp từ {conversations.length} hội thoại đa nền tảng của Mây Store.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSimulateModal}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Mô phỏng tin nhắn mới</span>
        </button>
      </div>

      {/* 5 Key Metrics */}
      <section aria-label="Thống kê tin nhắn trong ngày">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Tổng tin nhắn hôm nay</span>
              <MessageCircle className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A]">
              {totalMessagesToday}
            </div>
            <div className="mt-1 text-xs text-[#475569]">
              Trên {conversations.length} hội thoại
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#FDE68A] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#92400E]">
              <span>Tin nhắn chưa phản hồi</span>
              <Clock className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#92400E]">
              {unansweredList.length}
            </div>
            <div className="mt-1 text-xs text-[#B45309]">
              Cần AI hoặc nhân viên xử lý
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#BAE6FD] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#075985]">
              <span>AI đã xử lý tự động</span>
              <Bot className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0369A1]">
              {aiHandledCount}
            </div>
            <div className="mt-1 text-xs text-[#0284C7]">
              Trả lời theo dữ liệu shop
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DDD6FE] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#5B21B6]">
              <span>Đang chờ nhân viên</span>
              <UserCheck className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#6D28D9]">
              {waitingStaffList.length}
            </div>
            <div className="mt-1 text-xs text-[#6D28D9]">
              Ngoài dữ liệu hoặc chốt đơn
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-white rounded-xl border border-[#E2E8F0] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Phản hồi trung bình</span>
              <Timer className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A]">
              {avgResponseSeconds}s
            </div>
            <div className="mt-1 text-xs text-[#475569]">
              Tính trên {respondedConversations.length} hội thoại đã trả lời
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid: Alert List (Priority) + Platform Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Alert List: Unanswered & Waiting Staff */}
        <section
          aria-label="Cảnh báo tin nhắn cần xử lý"
          className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] flex flex-col"
        >
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Cảnh báo tin nhắn cần xử lý ngay
                </h3>
                <p className="text-xs text-[#475569]">
                  Các hội thoại chưa phản hồi hoặc AI vừa chuyển tiếp cho nhân viên
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E]">
              {priorityQueue.length} hội thoại
            </span>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                Tất cả tin nhắn đã được phản hồi.
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Bạn có thể nhấn &ldquo;Mô phỏng tin nhắn mới&rdquo; để kiểm tra luồng tiếp nhận của AI.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] max-h-[420px] overflow-y-auto">
              {priorityQueue.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <div
                    key={conv.id}
                    className="px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#0F172A]">
                          {conv.customerName}
                        </span>
                        <PlatformBadge platform={conv.platform} />
                        <StatusBadge status={conv.status} />
                      </div>
                      <p className="text-xs text-[#475569] line-clamp-1">
                        {lastMsg?.text}
                      </p>
                      {conv.escalateReason && (
                        <p className="text-xs text-[#6D28D9] font-medium">
                          Lý do chuyển: {conv.escalateReason}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[#64748B]">{conv.updatedAt}</span>
                      <button
                        type="button"
                        onClick={() => onOpenConversation(conv.id)}
                        className="min-h-[38px] inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                      >
                        <span>Xử lý ngay</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Platform Chart */}
        <section
          aria-label="Biểu đồ tin nhắn theo nền tảng"
          className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-5 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">
              Số lượng tin nhắn theo từng nền tảng hôm nay
            </h3>
            <p className="text-xs text-[#475569] mt-1">
              Nhấn vào từng kênh để lọc nhanh hội thoại trong Hộp thư chung (Chế độ DEMO)
            </p>

            <div className="mt-6 space-y-5">
              {platformStats.map((item) => {
                const widthPercent = Math.round((item.messages / maxMessages) * 100);
                return (
                  <button
                    key={item.platform}
                    type="button"
                    onClick={() => onFilterByPlatform(item.platform)}
                    className="w-full text-left group rounded-lg p-2.5 -mx-2.5 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex items-center justify-between text-sm mb-2">
                      <div className="flex items-center gap-2">
                        <PlatformBadge platform={item.platform} />
                        <span className="text-xs text-[#475569]">
                          {item.conversations} hội thoại
                        </span>
                      </div>
                      <span className="font-bold text-[#0F172A]">
                        {item.messages} tin nhắn
                      </span>
                    </div>

                    <div className="w-full h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                        style={{ width: `${Math.max(widthPercent, 6)}%` }}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-xs text-[#475569]">
                      <span>
                        Chưa phản hồi:{' '}
                        <strong className="text-[#92400E]">{item.unanswered}</strong>
                      </span>
                      <span className="text-[#0284C7] font-medium group-hover:underline">
                        Xem hộp thư
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E2E8F0] text-xs text-[#475569]">
            Tỷ lệ tự động hóa hiện tại:{' '}
            <strong className="text-[#0F172A]">
              {conversations.length > 0
                ? Math.round((aiHandledCount / conversations.length) * 100)
                : 0}
              %
            </strong>{' '}
            hội thoại được AI phản hồi trực tiếp từ dữ liệu Mây Store.
          </div>
        </section>
      </div>
    </div>
  );
}
