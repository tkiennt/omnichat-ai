import { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Bot,
  ChevronLeft,
  Info,
  Plus,
  Search,
  Send,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import {
  AISettings,
  Conversation,
  ConversationStatus,
  Platform,
} from '../types/omnichat';
import { PlatformBadge } from './PlatformBadge';
import { StatusBadge } from './StatusBadge';

interface InboxViewProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelectConversation: (id: string) => void;
  platformFilter: Platform | 'all';
  onPlatformFilterChange: (platform: Platform | 'all') => void;
  statusFilter: ConversationStatus | 'all';
  onStatusFilterChange: (status: ConversationStatus | 'all') => void;
  onSendStaffMessage: (convId: string, text: string) => void;
  onTriggerAIReply: (convId: string) => Promise<void>;
  onEscalateToStaff: (convId: string) => void;
  onTakeOverConversation: (convId: string) => void;
  onReturnToAI: (convId: string) => void;
  onChangeStatus: (convId: string, status: ConversationStatus) => void;
  onSimulateCustomerReply: (convId: string, text: string) => Promise<void>;
  onOpenSimulateModal: () => void;
  aiSettings: AISettings;
}

const QUICK_SCENARIOS = [
  {
    label: 'Hỏi giá',
    text: 'Shop ơi, sản phẩm này giá bao nhiêu?',
  },
  {
    label: 'Hỏi giao hàng',
    text: 'Shop giao hàng mất bao lâu?',
  },
  {
    label: 'Hỏi màu sắc',
    text: 'Sản phẩm này có những màu nào?',
  },
  {
    label: 'Ngoài dữ liệu (6 tháng)',
    text: 'Nếu sản phẩm bị lỗi sau 6 tháng thì shop có bồi thường không?',
  },
];

export function InboxView({
  conversations,
  selectedId,
  onSelectConversation,
  platformFilter,
  onPlatformFilterChange,
  statusFilter,
  onStatusFilterChange,
  onSendStaffMessage,
  onTriggerAIReply,
  onEscalateToStaff,
  onTakeOverConversation,
  onReturnToAI,
  onChangeStatus,
  onSimulateCustomerReply,
  onOpenSimulateModal,
}: InboxViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [draftText, setDraftText] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [expandedMetaIds, setExpandedMetaIds] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleMeta = (msgId: string) => {
    setExpandedMetaIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const filteredConversations = conversations.filter((conv) => {
    const matchesPlatform =
      platformFilter === 'all' || conv.platform === platformFilter;
    const matchesStatus =
      statusFilter === 'all' || conv.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      conv.customerName.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.text.toLowerCase().includes(q));
    return matchesPlatform && matchesStatus && matchesSearch;
  });

  const activeConv =
    conversations.find((c) => c.id === selectedId) ||
    filteredConversations[0] ||
    null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.id, activeConv?.messages.length]);

  const handleSelectConv = (id: string) => {
    onSelectConversation(id);
    setMobileShowChat(true);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draftText.trim()) return;
    onSendStaffMessage(activeConv.id, draftText.trim());
    setDraftText('');
  };

  const handleRunAI = async () => {
    if (!activeConv || isAiThinking) return;
    setIsAiThinking(true);
    try {
      await onTriggerAIReply(activeConv.id);
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleQuickScenario = async (text: string) => {
    if (!activeConv || isAiThinking) return;
    setIsAiThinking(true);
    try {
      await onSimulateCustomerReply(activeConv.id, text);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <div className="h-[calc(100dvh-121px)] lg:h-screen flex flex-col bg-[#F8FAFC]">
      {/* Top Bar */}
      <div className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
          Hộp thư chung
        </h2>
        <button
          type="button"
          onClick={onOpenSimulateModal}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6] transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tin nhắn mới</span>
        </button>
      </div>

      {/* Split Pane */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left: Conversation List */}
        <section
          aria-label="Danh sách hội thoại"
          className={`${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          } w-full md:w-80 lg:w-96 flex-col bg-white border-r border-[#E2E8F0] shrink-0`}
        >
          {/* Search & Filters */}
          <div className="p-3.5 border-b border-[#E2E8F0] space-y-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên khách hàng hoặc nội dung..."
                aria-label="Tìm kiếm hội thoại"
                className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] pl-9 pr-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#6D28D9] focus:outline-none"
              />
            </div>

            {/* Platform Filter Pills */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo nền tảng">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'facebook', label: 'Facebook' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'tiktok', label: 'TikTok' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPlatformFilterChange(p.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    platformFilter === p.id
                      ? 'bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div>
              <label htmlFor="status-filter" className="sr-only">
                Lọc theo trạng thái
              </label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) =>
                  onStatusFilterChange(e.target.value as ConversationStatus | 'all')
                }
                className="w-full min-h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              >
                <option value="all">Tất cả trạng thái ({conversations.length})</option>
                <option value="unanswered">Chưa phản hồi</option>
                <option value="ai_replied">AI đã trả lời</option>
                <option value="waiting_staff">Chờ nhân viên</option>
                <option value="staff_replied">Nhân viên đã trả lời</option>
              </select>
            </div>
          </div>

          {/* List Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-sm font-medium text-[#0F172A]">
                  Không tìm thấy hội thoại phù hợp.
                </p>
                <p className="text-xs text-[#475569]">
                  Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc nền tảng.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onPlatformFilterChange('all');
                    onStatusFilterChange('all');
                  }}
                  className="mt-2 inline-flex items-center rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                const isSelected = activeConv?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConv(conv.id)}
                    className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#F5F3FF] border-l-4 border-l-[#6D28D9]'
                        : 'hover:bg-[#F8FAFC] border-l-4 border-l-transparent'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0"
                      style={{ backgroundColor: conv.avatarColor }}
                      aria-hidden="true"
                    >
                      {conv.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#0F172A] truncate">
                          {conv.customerName}
                        </span>
                        <span className="text-[11px] text-[#64748B] shrink-0">
                          {conv.updatedAt}
                        </span>
                      </div>

                      <p className="text-xs text-[#475569] line-clamp-1">
                        {lastMsg?.sender === 'ai' && (
                          <span className="font-medium text-[#0284C7]">AI: </span>
                        )}
                        {lastMsg?.sender === 'staff' && (
                          <span className="font-medium text-[#6D28D9]">NV: </span>
                        )}
                        {lastMsg?.text}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <PlatformBadge platform={conv.platform} showLabel={false} />
                        <StatusBadge status={conv.status} />
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Chat Area */}
        <section
          aria-label="Chi tiết hội thoại"
          className={`${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col min-w-0 bg-[#F8FAFC]`}
        >
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div>
                <p className="text-base font-semibold text-[#0F172A]">
                  Chọn một hội thoại để bắt đầu
                </p>
                <p className="text-sm text-[#475569] mt-1">
                  Nhấn vào khách hàng ở danh sách bên trái để xem nội dung và tương tác với AI.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-[#E2E8F0] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    aria-label="Quay lại danh sách"
                    className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div
                    className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0"
                    style={{ backgroundColor: activeConv.avatarColor }}
                    aria-hidden="true"
                  >
                    {activeConv.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-[#0F172A] truncate">
                        {activeConv.customerName}
                      </h3>
                      <PlatformBadge platform={activeConv.platform} />
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569]">
                        {activeConv.handler === 'ai'
                          ? 'AI đang xử lý'
                          : 'Nhân viên đang xử lý'}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] truncate">
                      {activeConv.customerHandle}
                      {activeConv.productInterest
                        ? ` · Quan tâm: ${activeConv.productInterest}`
                        : ''}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Thay đổi trạng thái hội thoại"
                    value={activeConv.status}
                    onChange={(e) =>
                      onChangeStatus(
                        activeConv.id,
                        e.target.value as ConversationStatus
                      )
                    }
                    className="min-h-[38px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="unanswered">Chưa phản hồi</option>
                    <option value="ai_replied">AI đã trả lời</option>
                    <option value="waiting_staff">Chờ nhân viên</option>
                    <option value="staff_replied">Nhân viên đã trả lời</option>
                  </select>

                  {activeConv.handler === 'ai' ? (
                    <button
                      type="button"
                      onClick={() => onEscalateToStaff(activeConv.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#EDE9FE] transition-colors"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Chuyển cho nhân viên</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReturnToAI(activeConv.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-[#E0F2FE] transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Trả lại cho AI</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Escalation Alert Banner */}
              {activeConv.status === 'waiting_staff' && (
                <div className="bg-[#F5F3FF] border-b border-[#DDD6FE] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 text-[#6D28D9] shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-[#4C1D95] truncate">
                      Cần nhân viên hỗ trợ
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTakeOverConversation(activeConv.id)}
                    className="min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6] transition-colors shrink-0"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Tiếp nhận</span>
                  </button>
                </div>
              )}

              {/* Messages Thread */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {activeConv.messages.map((msg) => {
                  const isCustomer = msg.sender === 'customer';
                  const isAI = msg.sender === 'ai';
                  const isStaff = msg.sender === 'staff';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isCustomer ? 'items-start' : 'items-end'
                      }`}
                    >
                      {/* Sender Label */}
                      <div className="flex items-center gap-1.5 mb-1 text-xs font-medium text-[#475569]">
                        {isCustomer && (
                          <>
                            <User className="w-3.5 h-3.5 text-[#64748B]" />
                            <span>{activeConv.customerName} (Khách hàng)</span>
                          </>
                        )}
                        {isAI && (
                          <>
                            <Bot className="w-3.5 h-3.5 text-[#0284C7]" />
                            <span className="text-[#0369A1]">OmniChat AI</span>
                          </>
                        )}
                        {isStaff && (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
                            <span className="text-[#6D28D9]">Nhân viên Shop</span>
                          </>
                        )}
                        <span className="text-[#94A3B8]">· {msg.timestamp}</span>
                      </div>

                      {/* Bubble */}
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          isCustomer
                            ? 'bg-white border border-[#E2E8F0] text-[#0F172A] rounded-tl-sm'
                            : isAI
                            ? 'bg-[#F0F9FF] border border-[#BAE6FD] text-[#0F172A] rounded-tr-sm'
                            : 'bg-[#6D28D9] text-white rounded-tr-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>

                        {/* Compact AI Reasoning Toggle */}
                        {isAI && msg.aiMeta && (
                          <div className="mt-2 pt-2 border-t border-[#BAE6FD]/80 text-[11px] text-[#0369A1]">
                            <button
                              type="button"
                              onClick={() => toggleMeta(msg.id)}
                              className="inline-flex items-center gap-1 font-medium hover:underline"
                            >
                              <Info className="w-3 h-3 shrink-0" />
                              <span>
                                {msg.aiMeta.intent} ·{' '}
                                {expandedMetaIds[msg.id] ? 'Ẩn chi tiết' : 'Xem nguồn'}
                              </span>
                            </button>
                            {expandedMetaIds[msg.id] && (
                              <div className="mt-1.5 space-y-0.5 text-[#0C4A6E]">
                                <p>Nguồn: {msg.aiMeta.source}</p>
                                <p>{msg.aiMeta.reasoning}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Demo Scenarios + Composer */}
              <div className="bg-white border-t border-[#E2E8F0] p-3.5 sm:p-4 space-y-3">
                {/* Quick test scenarios for lecturer demo */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="text-[11px] font-semibold text-[#475569] mr-1 shrink-0">
                    Thử nhanh:
                  </span>
                  {QUICK_SCENARIOS.map((sc) => (
                    <button
                      key={sc.label}
                      type="button"
                      disabled={isAiThinking}
                      onClick={() => handleQuickScenario(sc.text)}
                      className="min-h-[32px] shrink-0 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155] hover:bg-[#E0F2FE] hover:border-[#BAE6FD] hover:text-[#0369A1] transition-colors disabled:opacity-50"
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>

                {/* Staff Input Form + AI Reply Button */}
                <form onSubmit={handleSend} className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder="Nhập tin nhắn trả lời khách hàng với tư cách nhân viên..."
                      aria-label="Nội dung tin nhắn nhân viên"
                      className="flex-1 min-h-[44px] rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D9] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draftText.trim()}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 transition-colors shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Gửi</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunAI}
                    disabled={isAiThinking}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#7DD3FC] bg-[#E0F2FE] px-4 py-2 text-sm font-semibold text-[#0369A1] hover:bg-[#BAE6FD] disabled:opacity-50 transition-colors shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isAiThinking ? 'AI đang xử lý...' : 'AI trả lời'}</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
