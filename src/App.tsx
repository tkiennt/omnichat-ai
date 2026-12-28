import { useState } from 'react';
import {
  INITIAL_AI_SETTINGS,
  INITIAL_CONVERSATIONS,
  INITIAL_PRODUCTS,
  INITIAL_SHOP_POLICY,
} from './data/seedData';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  ActivePage,
  AISettings,
  Conversation,
  ConversationStatus,
  Platform,
  Product,
  ShopPolicy,
} from './types/omnichat';
import { generateAIReply } from './utils/aiEngine';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { InboxView } from './components/InboxView';
import { ProductsView } from './components/ProductsView';
import { SettingsView } from './components/SettingsView';
import { SimulateMessageModal } from './components/SimulateMessageModal';

function getCurrentTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function App() {
  const [conversations, setConversations] = useLocalStorage<Conversation[]>(
    'omnichat_v1_conversations',
    INITIAL_CONVERSATIONS
  );
  const [products, setProducts] = useLocalStorage<Product[]>(
    'omnichat_v1_products',
    INITIAL_PRODUCTS
  );
  const [policy, setPolicy] = useLocalStorage<ShopPolicy>(
    'omnichat_v1_policy',
    INITIAL_SHOP_POLICY
  );
  const [aiSettings, setAiSettings] = useLocalStorage<AISettings>(
    'omnichat_v1_settings',
    INITIAL_AI_SETTINGS
  );

  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [selectedConvId, setSelectedConvId] = useState<string | null>(
    INITIAL_CONVERSATIONS[0]?.id || null
  );
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ConversationStatus | 'all'>(
    'all'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simulateModalOpen, setSimulateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const unansweredCount = conversations.filter(
    (c) => c.status === 'unanswered'
  ).length;
  const waitingStaffCount = conversations.filter(
    (c) => c.status === 'waiting_staff'
  ).length;

  const handleOpenConversation = (convId: string) => {
    setSelectedConvId(convId);
    setPlatformFilter('all');
    setStatusFilter('all');
    setActivePage('inbox');
  };

  const handleFilterByPlatform = (platform: Platform) => {
    setPlatformFilter(platform);
    setStatusFilter('all');
    const firstMatch = conversations.find((c) => c.platform === platform);
    if (firstMatch) setSelectedConvId(firstMatch.id);
    setActivePage('inbox');
  };

  const handleSendStaffMessage = (convId: string, text: string) => {
    const time = getCurrentTimeLabel();
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        return {
          ...conv,
          status: 'staff_replied',
          handler: 'staff',
          escalateReason: undefined,
          unreadCount: 0,
          updatedAt: time,
          responseTimeSeconds: conv.responseTimeSeconds ?? 15,
          messages: [
            ...conv.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'staff',
              text,
              timestamp: time,
            },
          ],
        };
      })
    );
  };

  const runAIForConversation = async (
    convId: string,
    latestCustomerText: string,
    productInterest?: string
  ) => {
    const result = await generateAIReply(
      latestCustomerText,
      products,
      policy,
      aiSettings,
      productInterest
    );

    const time = getCurrentTimeLabel();
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== convId) return conv;
        return {
          ...conv,
          status: result.shouldEscalate ? 'waiting_staff' : 'ai_replied',
          handler: result.shouldEscalate ? 'staff' : 'ai',
          escalateReason: result.shouldEscalate
            ? result.escalateReason
            : undefined,
          unreadCount: result.shouldEscalate ? 1 : 0,
          updatedAt: time,
          responseTimeSeconds: 2,
          messages: [
            ...conv.messages,
            {
              id: `msg-ai-${Date.now()}`,
              sender: 'ai',
              text: result.replyText,
              timestamp: time,
              aiMeta: result.meta,
            },
          ],
        };
      })
    );

    if (result.shouldEscalate) {
      showToast('AI đã phát hiện câu hỏi cần nhân viên hỗ trợ và chuyển tiếp.');
    } else {
      showToast('OmniChat AI đã tra cứu dữ liệu và phản hồi khách hàng.');
    }
  };

  const handleTriggerAIReply = async (convId: string) => {
    const conv = conversations.find((c) => c.id === convId);
    if (!conv) return;
    const lastCustomerMsg = [...conv.messages]
      .reverse()
      .find((m) => m.sender === 'customer');
    if (!lastCustomerMsg) return;
    await runAIForConversation(convId, lastCustomerMsg.text, conv.productInterest);
  };

  const handleSimulateCustomerReply = async (convId: string, text: string) => {
    const conv = conversations.find((c) => c.id === convId);
    if (!conv) return;
    const time = getCurrentTimeLabel();

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          status: 'unanswered',
          unreadCount: c.unreadCount + 1,
          updatedAt: time,
          messages: [
            ...c.messages,
            {
              id: `msg-cust-${Date.now()}`,
              sender: 'customer',
              text,
              timestamp: time,
            },
          ],
        };
      })
    );

    if (aiSettings.autoReplyEnabled && conv.handler === 'ai') {
      await runAIForConversation(convId, text, conv.productInterest);
    } else {
      showToast('Đã nhận tin nhắn khách hàng mới (đang chờ xử lý).');
    }
  };

  const handleCreateSimulatedConversation = async (payload: {
    customerName: string;
    platform: Platform;
    messageText: string;
    productInterest?: string;
  }) => {
    const time = getCurrentTimeLabel();
    const newId = `conv-${Date.now()}`;
    const colors = ['#0284C7', '#6D28D9', '#0369A1', '#7C3AED'];
    const avatarColor = colors[conversations.length % colors.length];
    const initialHandler = aiSettings.defaultHandler;

    const newConv: Conversation = {
      id: newId,
      customerName: payload.customerName,
      customerHandle: `@${payload.customerName
        .toLowerCase()
        .replace(/\s+/g, '')
        .slice(0, 12)}`,
      avatarInitials: getInitials(payload.customerName),
      avatarColor,
      platform: payload.platform,
      status: initialHandler === 'staff' ? 'waiting_staff' : 'unanswered',
      handler: initialHandler,
      escalateReason:
        initialHandler === 'staff'
          ? 'Cài đặt mặc định: Chuyển thẳng nhân viên xử lý'
          : undefined,
      productInterest: payload.productInterest,
      unreadCount: 1,
      updatedAt: time,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'customer',
          text: payload.messageText,
          timestamp: time,
        },
      ],
    };

    setConversations((prev) => [newConv, ...prev]);
    setSelectedConvId(newId);
    setPlatformFilter('all');
    setStatusFilter('all');
    setActivePage('inbox');

    if (aiSettings.autoReplyEnabled && initialHandler === 'ai') {
      await runAIForConversation(
        newId,
        payload.messageText,
        payload.productInterest
      );
    } else {
      showToast(`Đã tiếp nhận tin nhắn mới từ ${payload.customerName}.`);
    }
  };

  const handleEscalateToStaff = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              status: 'waiting_staff',
              handler: 'staff',
              escalateReason: 'Chuyển thủ công để nhân viên kiểm tra và hỗ trợ',
            }
          : c
      )
    );
    showToast('Đã chuyển hội thoại vào danh sách chờ nhân viên.');
  };

  const handleTakeOverConversation = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              handler: 'staff',
              escalateReason: undefined,
            }
          : c
      )
    );
    showToast('Bạn đã tiếp nhận hội thoại. Hãy nhập phản hồi cho khách hàng.');
  };

  const handleReturnToAI = (convId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              handler: 'ai',
              status:
                c.status === 'waiting_staff' ? 'ai_replied' : c.status,
              escalateReason: undefined,
            }
          : c
      )
    );
    showToast('Đã trả lại hội thoại cho OmniChat AI xử lý tự động.');
  };

  const handleChangeStatus = (convId: string, status: ConversationStatus) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, status } : c))
    );
    showToast('Đã cập nhật trạng thái hội thoại.');
  };

  const handleSaveProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    showToast(`Đã lưu sản phẩm "${product.name}" vào cơ sở dữ liệu.`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Đã xóa sản phẩm khỏi cơ sở dữ liệu.');
  };

  const handleResetDemo = () => {
    setConversations(INITIAL_CONVERSATIONS);
    setProducts(INITIAL_PRODUCTS);
    setPolicy(INITIAL_SHOP_POLICY);
    setAiSettings(INITIAL_AI_SETTINGS);
    setSelectedConvId(INITIAL_CONVERSATIONS[0]?.id || null);
    setPlatformFilter('all');
    setStatusFilter('all');
    showToast('Đã khôi phục toàn bộ dữ liệu mẫu của Mây Store.');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        unansweredCount={unansweredCount}
        waitingStaffCount={waitingStaffCount}
        shopName={policy.shopName}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={setMobileMenuOpen}
      />

      <main className="flex-1 min-w-0 pb-16 lg:pb-0">
        {activePage === 'dashboard' && (
          <DashboardView
            conversations={conversations}
            onOpenConversation={handleOpenConversation}
            onFilterByPlatform={handleFilterByPlatform}
            onOpenSimulateModal={() => setSimulateModalOpen(true)}
          />
        )}

        {activePage === 'inbox' && (
          <InboxView
            conversations={conversations}
            selectedId={selectedConvId}
            onSelectConversation={setSelectedConvId}
            platformFilter={platformFilter}
            onPlatformFilterChange={setPlatformFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onSendStaffMessage={handleSendStaffMessage}
            onTriggerAIReply={handleTriggerAIReply}
            onEscalateToStaff={handleEscalateToStaff}
            onTakeOverConversation={handleTakeOverConversation}
            onReturnToAI={handleReturnToAI}
            onChangeStatus={handleChangeStatus}
            onSimulateCustomerReply={handleSimulateCustomerReply}
            onOpenSimulateModal={() => setSimulateModalOpen(true)}
            aiSettings={aiSettings}
          />
        )}

        {activePage === 'products' && (
          <ProductsView
            products={products}
            policy={policy}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onSavePolicy={(next) => {
              setPolicy(next);
              showToast('Đã cập nhật chính sách cửa hàng.');
            }}
          />
        )}

        {activePage === 'settings' && (
          <SettingsView
            settings={aiSettings}
            onUpdateSettings={(next) => {
              setAiSettings(next);
              showToast('Đã lưu cài đặt AI.');
            }}
          />
        )}
      </main>

      <SimulateMessageModal
        isOpen={simulateModalOpen}
        onClose={() => setSimulateModalOpen(false)}
        products={products}
        onCreateSimulatedConversation={handleCreateSimulatedConversation}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-4 right-4 left-4 sm:left-auto z-50 rounded-lg bg-[#0F172A] text-white px-4 py-3 text-xs sm:text-sm font-medium shadow-lg border border-[#334155]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
