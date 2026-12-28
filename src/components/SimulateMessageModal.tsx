import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Platform, Product } from '../types/omnichat';

interface SimulateMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onCreateSimulatedConversation: (payload: {
    customerName: string;
    platform: Platform;
    messageText: string;
    productInterest?: string;
  }) => void;
}

const SAMPLE_PROMPTS = [
  'Shop ơi, Túi Canvas giá bao nhiêu ạ?',
  'Shop giao hàng mất bao lâu?',
  'Bình giữ nhiệt có những màu nào thế shop?',
  'Nếu sản phẩm bị lỗi sau 6 tháng thì shop có bồi thường không?',
  'Mình muốn đặt 1 Túi đeo chéo màu Đen giao về Hà Nội nhé.',
];

export function SimulateMessageModal({
  isOpen,
  onClose,
  products,
  onCreateSimulatedConversation,
}: SimulateMessageModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [platform, setPlatform] = useState<Platform>('facebook');
  const [productInterest, setProductInterest] = useState('');
  const [messageText, setMessageText] = useState(SAMPLE_PROMPTS[0]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    onCreateSimulatedConversation({
      customerName: customerName.trim() || 'Khách hàng mới',
      platform,
      messageText: messageText.trim(),
      productInterest: productInterest || undefined,
    });
    setCustomerName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulate-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-[#E2E8F0] shadow-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h3 id="simulate-modal-title" className="text-base font-bold text-[#0F172A]">
              Mô phỏng tin nhắn khách hàng mới
            </h3>
            <p className="text-xs text-[#475569]">
              Kiểm tra luồng tiếp nhận đa nền tảng và phản hồi của AI
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F8FAFC]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sim-customer-name"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Tên khách hàng
              </label>
              <input
                id="sim-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Lan Anh"
                className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="sim-platform"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Nền tảng gửi tin (DEMO)
              </label>
              <select
                id="sim-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              >
                <option value="facebook">Facebook Messenger</option>
                <option value="instagram">Instagram Direct</option>
                <option value="tiktok">TikTok Shop Chat</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="sim-product"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Sản phẩm đang xem (tùy chọn)
            </label>
            <select
              id="sim-product"
              value={productInterest}
              onChange={(e) => setProductInterest(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
            >
              <option value="">Không chọn cụ thể</option>
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sim-message"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Nội dung tin nhắn khách hàng
            </label>
            <textarea
              id="sim-message"
              rows={3}
              required
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Nhập câu hỏi của khách hàng..."
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessageText(prompt)}
                  className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] text-[#475569] hover:bg-[#E0F2FE] hover:text-[#0369A1]"
                >
                  Mẫu {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B21B6]"
            >
              Gửi tin nhắn mô phỏng
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
