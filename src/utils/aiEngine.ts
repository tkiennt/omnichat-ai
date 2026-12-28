import { AISettings, AIMeta, Product, ShopPolicy } from '../types/omnichat';

export interface AIAnalysisResult {
  replyText: string;
  shouldEscalate: boolean;
  escalateReason?: string;
  meta: AIMeta;
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
}

function findMentionedProduct(
  normalizedMsg: string,
  products: Product[],
  fallbackProductName?: string
): Product | undefined {
  for (const product of products) {
    const normName = normalizeVietnamese(product.name);
    if (normalizedMsg.includes(normName)) {
      return product;
    }
    const words = normName.split(/\s+/).filter((w) => w.length > 2);
    if (words.length >= 2 && words.every((w) => normalizedMsg.includes(w))) {
      return product;
    }
  }

  if (normalizedMsg.includes('binh') && normalizedMsg.includes('nhiet')) {
    return products.find((p) => normalizeVietnamese(p.name).includes('binh'));
  }
  if (normalizedMsg.includes('deo cheo')) {
    return products.find((p) => normalizeVietnamese(p.name).includes('deo cheo'));
  }
  if (normalizedMsg.includes('canvas')) {
    return products.find((p) => normalizeVietnamese(p.name).includes('canvas'));
  }

  if (fallbackProductName) {
    return products.find(
      (p) => normalizeVietnamese(p.name) === normalizeVietnamese(fallbackProductName)
    );
  }
  return undefined;
}

export function generateLocalAIReply(
  customerMessage: string,
  products: Product[],
  policy: ShopPolicy,
  settings: AISettings,
  productInterest?: string
): AIAnalysisResult {
  const norm = normalizeVietnamese(customerMessage);
  const matchedProduct = findMentionedProduct(norm, products, productInterest);

  // 1. Check explicit escalation rules first
  for (const rule of settings.escalationRules) {
    if (!rule.enabled || rule.keywords.length === 0) continue;
    const hitKeyword = rule.keywords.find((kw) =>
      norm.includes(normalizeVietnamese(kw))
    );
    if (hitKeyword) {
      const isOrderRule = rule.id === 'rule-3';
      if (isOrderRule && matchedProduct) {
        return {
          replyText: `${policy.shopName} đã ghi nhận nhu cầu đặt ${matchedProduct.name} (${formatVND(
            matchedProduct.price
          )}) của bạn. Mình xin phép chuyển hội thoại sang nhân viên để xác nhận địa chỉ, màu sắc và lên đơn giao trong ${policy.shippingTime} cho bạn nhé.`,
          shouldEscalate: true,
          escalateReason: `Khách có nhu cầu đặt hàng (${matchedProduct.name})`,
          meta: {
            intent: 'Đặt hàng / Chốt đơn',
            confidence: 'Cao',
            source: `Sản phẩm: ${matchedProduct.name} & Quy tắc chuyển tiếp`,
            escalated: true,
            reasoning: `Phát hiện từ khóa đặt hàng "${hitKeyword}". Chuyển nhân viên xác nhận vận đơn.`,
          },
        };
      }

      return {
        replyText: `Cảm ơn bạn đã liên hệ ${policy.shopName}. Câu hỏi của bạn (${hitKeyword}) hiện nằm ngoài dữ liệu tự động hoặc cần xác nhận trực tiếp. Mình xin phép chuyển hội thoại này cho nhân viên hỗ trợ để phản hồi chính xác nhất cho bạn nhé.`,
        shouldEscalate: true,
        escalateReason: `Phát hiện từ khóa "${hitKeyword}" thuộc quy tắc: ${rule.label}`,
        meta: {
          intent: 'Cần nhân viên hỗ trợ',
          confidence: 'Thấp',
          source: `Quy tắc chuyển tiếp: ${rule.label}`,
          escalated: true,
          reasoning: `Khớp từ khóa "${hitKeyword}". AI không tự ý tạo chính sách ngoài dữ liệu.`,
        },
      };
    }
  }

  // 2. Check Product FAQ & General FAQ
  for (const prod of products) {
    for (const faq of prod.faq) {
      const faqWords = normalizeVietnamese(faq.question)
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const matchCount = faqWords.filter((w) => norm.includes(w)).length;
      if (matchCount >= 3) {
        return {
          replyText: `Về ${prod.name}: ${faq.answer}`,
          shouldEscalate: false,
          meta: {
            intent: 'Câu hỏi thường gặp (Sản phẩm)',
            confidence: 'Cao',
            source: `FAQ của ${prod.name}`,
            reasoning: `Khớp ${matchCount} từ khóa với câu hỏi thường gặp của ${prod.name}.`,
          },
        };
      }
    }
  }

  // 3. Price inquiry
  if (
    norm.includes('gia') ||
    norm.includes('bao nhieu') ||
    norm.includes('tien') ||
    norm.includes('bn')
  ) {
    if (matchedProduct) {
      const stockText = matchedProduct.inStock ? 'hiện đang còn hàng' : 'tạm hết hàng';
      return {
        replyText: `Chào bạn, ${matchedProduct.name} tại ${policy.shopName} có giá ${formatVND(
          matchedProduct.price
        )} ạ. Sản phẩm ${stockText} với các màu: ${matchedProduct.colors.join(', ')}.`,
        shouldEscalate: false,
        meta: {
          intent: 'Hỏi giá sản phẩm',
          confidence: 'Cao',
          source: `Cơ sở dữ liệu sản phẩm: ${matchedProduct.name}`,
          reasoning: `Tra cứu trực tiếp giá bán (${formatVND(matchedProduct.price)}) từ bảng sản phẩm.`,
        },
      };
    }

    const priceList = products
      .map((p) => `${p.name}: ${formatVND(p.price)}`)
      .join('; ');
    return {
      replyText: `Chào bạn, bảng giá các sản phẩm hiện có tại ${policy.shopName} gồm: ${priceList}. Bạn đang quan tâm đến mẫu nào để mình tư vấn chi tiết hơn ạ?`,
      shouldEscalate: false,
      meta: {
        intent: 'Hỏi bảng giá chung',
        confidence: 'Trung bình',
        source: 'Danh mục sản phẩm Mây Store',
        reasoning: 'Khách hỏi giá nhưng chưa nêu rõ tên sản phẩm, trả về bảng giá hiện có.',
      },
    };
  }

  // 4. Colors / Product description inquiry
  if (
    norm.includes('mau') ||
    norm.includes('thong tin') ||
    norm.includes('mo ta') ||
    norm.includes('chi tiet') ||
    norm.includes('kich thuoc') ||
    norm.includes('chat lieu')
  ) {
    if (matchedProduct) {
      return {
        replyText: `${matchedProduct.name} hiện có các màu: ${matchedProduct.colors.join(
          ', '
        )}. Thông tin chi tiết: ${matchedProduct.description} (Giá bán: ${formatVND(
          matchedProduct.price
        )}).`,
        shouldEscalate: false,
        meta: {
          intent: 'Hỏi màu sắc & thông tin sản phẩm',
          confidence: 'Cao',
          source: `Cơ sở dữ liệu sản phẩm: ${matchedProduct.name}`,
          reasoning: `Truy xuất danh sách màu sắc và mô tả của ${matchedProduct.name}.`,
        },
      };
    }
  }

  // 5. Stock availability inquiry
  if (
    norm.includes('con hang') ||
    norm.includes('het hang') ||
    norm.includes('con khong') ||
    norm.includes('co san')
  ) {
    if (matchedProduct) {
      return {
        replyText: matchedProduct.inStock
          ? `Dạ ${matchedProduct.name} hiện đang còn hàng đầy đủ các màu (${matchedProduct.colors.join(
              ', '
            )}) với giá ${formatVND(matchedProduct.price)} ạ.`
          : `Dạ hiện tại ${matchedProduct.name} đang tạm hết hàng. Mình chuyển thông tin cho nhân viên để báo thời gian về hàng mới cho bạn nhé.`,
        shouldEscalate: !matchedProduct.inStock,
        escalateReason: matchedProduct.inStock
          ? undefined
          : `${matchedProduct.name} đang tạm hết hàng`,
        meta: {
          intent: 'Kiểm tra tình trạng còn hàng',
          confidence: 'Cao',
          source: `Kho hàng: ${matchedProduct.name}`,
          escalated: !matchedProduct.inStock,
          reasoning: `Kiểm tra trạng thái inStock=${matchedProduct.inStock}.`,
        },
      };
    }
  }

  // 6. Shipping, inspection, or return policy inquiry
  if (
    norm.includes('giao hang') ||
    norm.includes('bao lau') ||
    norm.includes('ship') ||
    norm.includes('van chuyen') ||
    norm.includes('kiem tra') ||
    norm.includes('dong kiem') ||
    norm.includes('doi tra')
  ) {
    return {
      replyText: `Thông tin giao hàng và chính sách tại ${policy.shopName}: Thời gian giao hàng dự kiến ${policy.shippingTime}. ${policy.inspectionPolicy} Chính sách đổi trả: ${policy.returnPolicy}`,
      shouldEscalate: false,
      meta: {
        intent: 'Hỏi chính sách giao hàng & đổi trả',
        confidence: 'Cao',
        source: 'Chính sách cửa hàng Mây Store',
        reasoning: 'Trích xuất chính xác thời gian giao hàng, kiểm tra hàng và đổi trả từ dữ liệu shop.',
      },
    };
  }

  // 7. Greeting
  if (
    norm === 'xin chao' ||
    norm === 'chao shop' ||
    norm === 'hello' ||
    norm === 'hi' ||
    norm.includes('tu van')
  ) {
    return {
      replyText: `Chào bạn, ${policy.shopName} rất vui được hỗ trợ bạn! Hiện shop có các sản phẩm: ${products
        .map((p) => `${p.name} (${formatVND(p.price)})`)
        .join(', ')}. Bạn cần tư vấn về sản phẩm hay chính sách giao hàng nào ạ?`,
      shouldEscalate: false,
      meta: {
        intent: 'Chào hỏi & gợi ý sản phẩm',
        confidence: 'Cao',
        source: 'Danh mục sản phẩm Mây Store',
        reasoning: 'Phản hồi chào hỏi và liệt kê sản phẩm hiện có trong cơ sở dữ liệu.',
      },
    };
  }

  // 8. Fallback: Out of database -> Escalate to staff (Never hallucinate!)
  return {
    replyText: `Cảm ơn bạn đã nhắn tin cho ${policy.shopName}. Hiện câu hỏi này chưa có thông tin chi tiết trong cơ sở dữ liệu tự động, mình xin phép chuyển cho nhân viên hỗ trợ trực tiếp giải đáp cho bạn nhé.`,
    shouldEscalate: true,
    escalateReason: 'Câu hỏi nằm ngoài cơ sở dữ liệu sản phẩm và chính sách hiện có',
    meta: {
      intent: 'Ngoài dữ liệu / Cần nhân viên',
      confidence: 'Thấp',
      source: 'Kiểm tra giới hạn dữ liệu',
      escalated: true,
      reasoning: 'Không tìm thấy thông tin khớp trong bảng sản phẩm hoặc chính sách. Chuyển nhân viên để tránh trả lời sai.',
    },
  };
}

export async function generateAIReply(
  customerMessage: string,
  products: Product[],
  policy: ShopPolicy,
  settings: AISettings,
  productInterest?: string
): Promise<AIAnalysisResult> {
  const apiKey = settings.geminiApiKey.trim();
  if (!apiKey) {
    return generateLocalAIReply(
      customerMessage,
      products,
      policy,
      settings,
      productInterest
    );
  }

  try {
    const systemInstruction = `Bạn là trợ lý CSKH của shop "${policy.shopName}".
CHỈ trả lời dựa trên dữ liệu JSON sau đây, tuyệt đối KHÔNG tự bịa giá, màu sắc hoặc chính sách ngoài dữ liệu.
Sản phẩm: ${JSON.stringify(products)}
Chính sách: ${JSON.stringify(policy)}
Nếu khách hỏi thông tin không có trong dữ liệu (ví dụ bảo hành 6 tháng, bồi thường, đặt sỉ, in logo...), hãy trả lời ngắn gọn bằng tiếng Việt rằng câu hỏi nằm ngoài dữ liệu tự động và sẽ chuyển cho nhân viên hỗ trợ, đồng thời bắt đầu câu trả lời bằng "[ESCALATE]".`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${systemInstruction}\n\nTin nhắn khách hàng: "${customerMessage}"`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 250 },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

    if (!rawText) {
      throw new Error('Empty Gemini response');
    }

    const shouldEscalate = rawText.startsWith('[ESCALATE]');
    const cleanText = rawText.replace(/^\[ESCALATE\]\s*/i, '').trim();

    return {
      replyText: cleanText,
      shouldEscalate,
      escalateReason: shouldEscalate
        ? 'Gemini AI xác định câu hỏi ngoài dữ liệu hoặc cần nhân viên'
        : undefined,
      meta: {
        intent: shouldEscalate ? 'Cần nhân viên hỗ trợ (Gemini)' : 'Tư vấn từ dữ liệu (Gemini)',
        confidence: shouldEscalate ? 'Thấp' : 'Cao',
        source: 'Gemini API + Dữ liệu Mây Store',
        escalated: shouldEscalate,
        reasoning: 'Phản hồi được tạo bởi Gemini API dựa trên dữ liệu sản phẩm và chính sách hiện tại.',
      },
    };
  } catch {
    return generateLocalAIReply(
      customerMessage,
      products,
      policy,
      settings,
      productInterest
    );
  }
}
