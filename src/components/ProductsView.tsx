import { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { FAQItem, Product, ShopPolicy } from '../types/omnichat';
import { formatVND } from '../utils/aiEngine';

interface ProductsViewProps {
  products: Product[];
  policy: ShopPolicy;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onSavePolicy: (policy: ShopPolicy) => void;
}

export function ProductsView({
  products,
  policy,
  onSaveProduct,
  onDeleteProduct,
  onSavePolicy,
}: ProductsViewProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states for Product Modal
  const [name, setName] = useState('');
  const [price, setPrice] = useState('150000');
  const [description, setDescription] = useState('');
  const [colorsText, setColorsText] = useState('');
  const [inStock, setInStock] = useState(true);
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [faqList, setFaqList] = useState<FAQItem[]>([]);

  // Policy edit state
  const [policyDraft, setPolicyDraft] = useState<ShopPolicy>(policy);
  const [policySavedMsg, setPolicySavedMsg] = useState(false);

  const openNewProductModal = () => {
    setEditingProduct(null);
    setName('');
    setPrice('');
    setDescription('');
    setColorsText('Trắng, Đen');
    setInStock(true);
    setShippingPolicy('Giao hàng toàn quốc 2–4 ngày, kiểm tra trước khi gửi.');
    setFaqList([]);
    setIsModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setPrice(String(prod.price));
    setDescription(prod.description);
    setColorsText(prod.colors.join(', '));
    setInStock(prod.inStock);
    setShippingPolicy(prod.shippingPolicy);
    setFaqList(prod.faq);
    setIsModalOpen(true);
  };

  const handleAddFaqRow = () => {
    setFaqList((prev) => [
      ...prev,
      { id: `faq-${Date.now()}`, question: '', answer: '' },
    ]);
  };

  const handleUpdateFaqRow = (
    id: string,
    field: 'question' | 'answer',
    val: string
  ) => {
    setFaqList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const handleRemoveFaqRow = (id: string) => {
    setFaqList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 0);
    const colors = colorsText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const newProduct: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: name.trim(),
      price: numericPrice,
      description: description.trim(),
      colors: colors.length > 0 ? colors : ['Mặc định'],
      inStock,
      shippingPolicy: shippingPolicy.trim(),
      faq: faqList.filter((f) => f.question.trim() && f.answer.trim()),
    };

    onSaveProduct(newProduct);
    setIsModalOpen(false);
  };

  const handleSaveShopPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePolicy(policyDraft);
    setPolicySavedMsg(true);
    setTimeout(() => setPolicySavedMsg(false), 2500);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Cơ sở dữ liệu sản phẩm & Chính sách
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            OmniChat AI chỉ tra cứu và trả lời dựa trên dữ liệu tại đây, không tự ý tạo giá bán hoặc chính sách ngoài danh mục.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewProductModal}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm sản phẩm mới</span>
        </button>
      </div>

      {/* Product List */}
      <section aria-label="Danh sách sản phẩm">
        {products.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
            <p className="text-base font-semibold text-[#0F172A]">
              Chưa có sản phẩm nào trong cơ sở dữ liệu.
            </p>
            <p className="text-sm text-[#475569] mt-1">
              Nhấn &ldquo;Thêm sản phẩm mới&rdquo; để AI có dữ liệu tư vấn cho khách hàng.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {products.map((prod) => (
              <article
                key={prod.id}
                className="bg-white rounded-xl border border-[#E2E8F0] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {prod.name}
                      </h3>
                      <div className="text-lg font-bold text-[#6D28D9] mt-0.5">
                        {formatVND(prod.price)}
                      </div>
                    </div>
                    {prod.inStock ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-xs font-medium text-[#065F46]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Còn hàng
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 text-xs font-medium text-[#991B1B]">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Hết hàng
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">
                    {prod.description}
                  </p>

                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="font-semibold text-[#0F172A]">Màu sắc: </span>
                      <span className="text-[#475569]">{prod.colors.join(', ')}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#0F172A]">Giao hàng: </span>
                      <span className="text-[#475569]">{prod.shippingPolicy}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#0F172A]">FAQ riêng: </span>
                      <span className="text-[#475569]">
                        {prod.faq.length > 0
                          ? `${prod.faq.length} câu hỏi`
                          : 'Chưa có'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditProductModal(prod)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(prod.id)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Shop Policy & General FAQ Form */}
      <section
        aria-label="Chính sách giao hàng và đổi trả chung"
        className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Chính sách cửa hàng & Câu hỏi thường gặp
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Chỉnh sửa trực tiếp chính sách mà AI sử dụng khi khách hỏi về giao hàng hoặc đổi trả.
            </p>
          </div>
          {policySavedMsg && (
            <span className="text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1 rounded-md">
              Đã lưu thay đổi vào LocalStorage
            </span>
          )}
        </div>

        <form onSubmit={handleSaveShopPolicy} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="policy-shipping"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Thời gian giao hàng
              </label>
              <input
                id="policy-shipping"
                type="text"
                value={policyDraft.shippingTime}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, shippingTime: e.target.value })
                }
                className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="policy-inspect"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Quy định kiểm tra hàng
              </label>
              <input
                id="policy-inspect"
                type="text"
                value={policyDraft.inspectionPolicy}
                onChange={(e) =>
                  setPolicyDraft({
                    ...policyDraft,
                    inspectionPolicy: e.target.value,
                  })
                }
                className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="policy-return"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Chính sách đổi trả
              </label>
              <input
                id="policy-return"
                type="text"
                value={policyDraft.returnPolicy}
                onChange={(e) =>
                  setPolicyDraft({ ...policyDraft, returnPolicy: e.target.value })
                }
                className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] focus:border-[#6D28D9] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369A1] transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Lưu chính sách cửa hàng</span>
            </button>
          </div>
        </form>
      </section>

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white border border-[#E2E8F0] shadow-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 id="product-modal-title" className="text-base font-bold text-[#0F172A]">
                {editingProduct ? `Chỉnh sửa: ${editingProduct.name}` : 'Thêm sản phẩm mới'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Đóng"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F8FAFC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitProduct}
              className="p-5 overflow-y-auto space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-name"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Tên sản phẩm
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Túi Canvas"
                    className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Giá bán (VNĐ)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="150000"
                    className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Mô tả sản phẩm
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Chất liệu, kích thước, công dụng..."
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="prod-colors"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Màu sắc (cách nhau bởi dấu phẩy)
                  </label>
                  <input
                    id="prod-colors"
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    placeholder="Trắng kem, Đen, Xanh rêu"
                    className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Tình trạng kho
                  </label>
                  <select
                    id="prod-stock"
                    value={inStock ? 'in_stock' : 'out_of_stock'}
                    onChange={(e) => setInStock(e.target.value === 'in_stock')}
                    className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="in_stock">Còn hàng</option>
                    <option value="out_of_stock">Tạm hết hàng</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="prod-ship"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Chính sách giao hàng sản phẩm
                </label>
                <input
                  id="prod-ship"
                  type="text"
                  value={shippingPolicy}
                  onChange={(e) => setShippingPolicy(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#6D28D9] focus:outline-none"
                />
              </div>

              {/* FAQ list */}
              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Câu hỏi thường gặp (FAQ)
                  </span>
                  <button
                    type="button"
                    onClick={handleAddFaqRow}
                    className="text-xs font-semibold text-[#6D28D9] hover:underline"
                  >
                    + Thêm câu hỏi
                  </button>
                </div>
                {faqList.map((faq) => (
                  <div
                    key={faq.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2E8F0]"
                  >
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        handleUpdateFaqRow(faq.id, 'question', e.target.value)
                      }
                      placeholder="Câu hỏi của khách..."
                      aria-label="Câu hỏi thường gặp"
                      className="sm:col-span-5 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={faq.answer}
                      onChange={(e) =>
                        handleUpdateFaqRow(faq.id, 'answer', e.target.value)
                      }
                      placeholder="Câu trả lời mẫu..."
                      aria-label="Câu trả lời mẫu"
                      className="sm:col-span-6 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFaqRow(faq.id)}
                      aria-label="Xóa câu hỏi"
                      className="sm:col-span-1 min-h-[32px] flex items-center justify-center text-[#991B1B] hover:bg-[#FEE2E2] rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5B21B6]"
                >
                  {editingProduct ? 'Lưu cập nhật' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
