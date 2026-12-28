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
    conversations: number;
    messages: number;
    unanswered: number;
    barColor: string;
  }[] = [
    {
      platform: 'facebook',
      conversations: conversations.filter((c) => c.platform === 'facebook').length,
      messages: conversations
        .filter((c) => c.platform === 'facebook')
        .reduce((s, c) => s + c.messages.length, 0),
      unanswered: unansweredList.filter((c) => c.platform === 'facebook').length,
      barColor: 'bg-[#0284C7]',
    },
    {
      platform: 'instagram',
      conversations: conversations.filter((c) => c.platform === 'instagram').length,
      messages: conversations
        .filter((c) => c.platform === 'instagram')
        .reduce((s, c) => s + c.messages.length, 0),
      unanswered: unansweredList.filter((c) => c.platform === 'instagram').length,
      barColor: 'bg-[#6D28D9]',
    },
    {
      platform: 'tiktok',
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Tổng quan hôm nay
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
            Mây Store · {conversations.length} hội thoại đa nền tảng
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSimulateModal}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Mô phỏng tin nhắn</span>
        </button>
      </div>

      {/* 5 Key Metrics */}
      <section aria-label="Thống kê tin nhắn trong ngày">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Tổng tin nhắn</span>
              <MessageCircle className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A]">
              {totalMessagesToday}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#FDE68A] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#92400E]">
              <span>Chưa phản hồi</span>
              <Clock className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#92400E]">
              {unansweredList.length}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#BAE6FD] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#075985]">
              <span>AI đã xử lý</span>
              <Bot className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0369A1]">
              {aiHandledCount}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DDD6FE] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#5B21B6]">
              <span>Chờ nhân viên</span>
              <UserCheck className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#6D28D9]">
              {waitingStaffList.length}
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-white rounded-xl border border-[#E2E8F0] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
              <span>Phản hồi TB</span>
              <Timer className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A]">
              {avgResponseSeconds}s
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Alert List */}
        <section
          aria-label="Cảnh báo tin nhắn cần xử lý"
          className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] flex flex-col"
        >
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
              <h3 className="text-sm sm:text-base font-semibold text-[#0F172A]">
                Cần xử lý ngay
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
              {priorityQueue.length}
            </span>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                Tất cả tin nhắn đã được phản hồi.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] max-h-[380px] overflow-y-auto">
              {priorityQueue.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <div
                    key={conv.id}
                    className="px-4 sm:px-5 py-3 hover:bg-[#F8FAFC] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-sm text-[#0F172A]">
                          {conv.customerName}
                        </span>
                        <PlatformBadge platform={conv.platform} showLabel={false} />
                        <StatusBadge status={conv.status} />
                      </div>
                      <p className="text-xs text-[#475569] line-clamp-1">
                        {lastMsg?.text}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenConversation(conv.id)}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors shrink-0"
                    >
                      <span>Mở</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Platform Chart */}
        <section
          aria-label="Biểu đồ tin nhắn theo nền tảng"
          className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm sm:text-base font-semibold text-[#0F172A]">
              Tin nhắn theo nền tảng
            </h3>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569]">
              DEMO
            </span>
          </div>

          <div className="space-y-4">
            {platformStats.map((item) => {
              const widthPercent = Math.round((item.messages / maxMessages) * 100);
              return (
                <button
                  key={item.platform}
                  type="button"
                  onClick={() => onFilterByPlatform(item.platform)}
                  className="w-full text-left group rounded-lg p-2 -mx-2 hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <div className="flex items-center gap-2">
                      <PlatformBadge platform={item.platform} />
                      <span className="text-xs text-[#475569]">
                        {item.conversations} hội thoại
                      </span>
                    </div>
                    <span className="font-bold text-[#0F172A]">
                      {item.messages} tin
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                      style={{ width: `${Math.max(widthPercent, 6)}%` }}
                    />
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[11px] text-[#475569]">
                    <span>
                      Chưa trả lời: <strong className="text-[#92400E]">{item.unanswered}</strong>
                    </span>
                    <span className="text-[#0284C7] font-medium group-hover:underline">
                      Lọc hộp thư
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
