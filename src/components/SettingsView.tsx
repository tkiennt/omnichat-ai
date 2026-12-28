import { useState } from 'react';
import { Bot, Check, KeyRound, ShieldAlert, UserCheck } from 'lucide-react';
import { AISettings, Platform } from '../types/omnichat';
import { PlatformIcon } from './PlatformBadge';

interface SettingsViewProps {
  settings: AISettings;
  onUpdateSettings: (next: AISettings) => void;
}

export function SettingsView({ settings, onUpdateSettings }: SettingsViewProps) {
  const [apiKeyInput, setApiKeyInput] = useState(settings.geminiApiKey);
  const [savedToast, setSavedToast] = useState(false);

  const toggleAutoReply = () => {
    onUpdateSettings({
      ...settings,
      autoReplyEnabled: !settings.autoReplyEnabled,
    });
  };

  const setDefaultHandler = (handler: 'ai' | 'staff') => {
    onUpdateSettings({
      ...settings,
      defaultHandler: handler,
    });
  };

  const toggleRule = (ruleId: string) => {
    onUpdateSettings({
      ...settings,
      escalationRules: settings.escalationRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    });
  };

  const togglePlatform = (platform: Platform) => {
    onUpdateSettings({
      ...settings,
      platforms: {
        ...settings.platforms,
        [platform]: {
          ...settings.platforms[platform],
          enabled: !settings.platforms[platform].enabled,
        },
      },
    });
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      geminiApiKey: apiKeyInput.trim(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
          Cài đặt AI & Kết nối nền tảng
        </h2>
        <p className="text-sm text-[#475569] mt-1">
          Điều chỉnh cơ chế trả lời tự động, quy tắc chuyển tiếp nhân viên và trạng thái kênh DEMO.
        </p>
      </div>

      {/* 1. Automation & Default Handler */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Chế độ trả lời tự động (Auto-Reply)
            </h3>
            <p className="text-xs text-[#475569] mt-1">
              Khi bật, tin nhắn mô phỏng mới sẽ được AI phân tích và phản hồi ngay lập tức dựa trên dữ liệu Mây Store.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoReplyEnabled}
            onClick={toggleAutoReply}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold border transition-colors shrink-0 ${
              settings.autoReplyEnabled
                ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                : 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]'
            }`}
          >
            {settings.autoReplyEnabled ? 'Đang BẬT tự động' : 'Đang TẮT tự động'}
          </button>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#0F172A] mb-3">
            Người xử lý mặc định cho hội thoại mới
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDefaultHandler('ai')}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                settings.defaultHandler === 'ai'
                  ? 'bg-[#F0F9FF] border-[#0284C7]'
                  : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              <Bot className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm text-[#0F172A]">
                  Ưu tiên OmniChat AI xử lý trước
                </div>
                <p className="text-xs text-[#475569] mt-1">
                  AI tiếp nhận, tra cứu bảng giá/chính sách và chỉ chuyển nhân viên khi thiếu dữ liệu.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDefaultHandler('staff')}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                settings.defaultHandler === 'staff'
                  ? 'bg-[#F5F3FF] border-[#6D28D9]'
                  : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              <UserCheck className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-sm text-[#0F172A]">
                  Chuyển thẳng cho Nhân viên
                </div>
                <p className="text-xs text-[#475569] mt-1">
                  Mọi hội thoại mới đều vào hàng chờ nhân viên, AI chỉ hỗ trợ khi nhân viên bấm nút.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Escalation Rules */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Trường hợp cần chuyển tiếp cho nhân viên
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Khi tin nhắn khách hàng khớp các điều kiện dưới đây, AI sẽ dừng trả lời tự động và đưa hội thoại vào hàng chờ nhân viên.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {settings.escalationRules.map((rule) => (
            <label
              key={rule.id}
              className="py-3.5 flex items-start justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="text-sm font-semibold text-[#0F172A]">
                  {rule.label}
                </div>
                <p className="text-xs text-[#475569]">{rule.description}</p>
                {rule.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {rule.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[11px] font-medium text-[#334155]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="checkbox"
                checked={rule.enabled}
                onChange={() => toggleRule(rule.id)}
                className="w-5 h-5 mt-1 accent-[#6D28D9] shrink-0"
              />
            </label>
          ))}
        </div>
      </section>

      {/* 3. Platform Connection Status (Explicit DEMO Mode) */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Trạng thái kết nối các nền tảng (Chế độ DEMO)
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Các kênh hiện đang chạy dữ liệu mô phỏng phục vụ trình diễn, chưa kết nối tài khoản Meta/TikTok thật.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
            Môi trường DEMO
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                key: 'facebook' as Platform,
                title: 'Facebook Messenger',
                account: settings.platforms.facebook.pageName,
                apiNote: 'Sẵn sàng tích hợp Meta Graph Webhook',
              },
              {
                key: 'instagram' as Platform,
                title: 'Instagram Direct',
                account: settings.platforms.instagram.accountName,
                apiNote: 'Sẵn sàng tích hợp Instagram Messaging API',
              },
              {
                key: 'tiktok' as Platform,
                title: 'TikTok Shop Chat',
                account: settings.platforms.tiktok.shopName,
                apiNote: 'Sẵn sàng tích hợp TikTok Partner API',
              },
            ]
          ).map((item) => {
            const enabled = settings.platforms[item.key].enabled;
            return (
              <div
                key={item.key}
                className="rounded-xl border border-[#E2E8F0] p-4 space-y-3 bg-[#F8FAFC]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PlatformIcon platform={item.key} className="w-5 h-5" />
                    <span className="font-semibold text-sm text-[#0F172A]">
                      {item.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E]">
                    DEMO
                  </span>
                </div>
                <div className="text-xs text-[#475569]">
                  <div className="font-medium text-[#0F172A]">{item.account}</div>
                  <div className="mt-0.5">{item.apiNote}</div>
                </div>
                <button
                  type="button"
                  onClick={() => togglePlatform(item.key)}
                  className={`w-full min-h-[36px] rounded-lg border text-xs font-semibold transition-colors ${
                    enabled
                      ? 'bg-white border-[#BAE6FD] text-[#0369A1] hover:bg-[#E0F2FE]'
                      : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#64748B]'
                  }`}
                >
                  {enabled ? 'Đang bật mô phỏng' : 'Đã tạm tắt'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Optional Real AI API Configuration */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#0284C7]" />
          <h3 className="text-base font-bold text-[#0F172A]">
            Tích hợp Gemini API (Tùy chọn)
          </h3>
        </div>
        <p className="text-xs text-[#475569]">
          Mặc định hệ thống sử dụng bộ suy luận nội bộ tra cứu chính xác từ dữ liệu Mây Store. Nếu có Gemini API Key, bạn có thể nhập bên dưới để gọi mô hình Gemini thực tế (key chỉ lưu trong LocalStorage trình duyệt của bạn).
        </p>

        <form onSubmit={handleSaveApiKey} className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="AIza... (để trống để dùng AI Engine nội bộ)"
            aria-label="Gemini API Key"
            className="flex-1 min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369A1]"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4" />
                <span>Đã lưu</span>
              </>
            ) : (
              <span>Lưu cấu hình</span>
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
