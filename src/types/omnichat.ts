export type Platform = 'facebook' | 'instagram' | 'tiktok';

export type ConversationStatus =
  | 'unanswered'
  | 'ai_replied'
  | 'waiting_staff'
  | 'staff_replied';

export type HandlerType = 'ai' | 'staff';

export interface AIMeta {
  intent: string;
  confidence: 'Cao' | 'Trung bình' | 'Thấp';
  source: string;
  escalated?: boolean;
  reasoning: string;
}

export interface Message {
  id: string;
  sender: 'customer' | 'ai' | 'staff';
  text: string;
  timestamp: string;
  aiMeta?: AIMeta;
}

export interface Conversation {
  id: string;
  customerName: string;
  customerHandle: string;
  avatarInitials: string;
  avatarColor: string;
  platform: Platform;
  status: ConversationStatus;
  handler: HandlerType;
  escalateReason?: string;
  productInterest?: string;
  responseTimeSeconds?: number;
  unreadCount: number;
  updatedAt: string;
  messages: Message[];
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  colors: string[];
  inStock: boolean;
  shippingPolicy: string;
  faq: FAQItem[];
}

export interface ShopPolicy {
  shopName: string;
  shippingTime: string;
  inspectionPolicy: string;
  returnPolicy: string;
  generalFaq: FAQItem[];
}

export interface EscalationRule {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  enabled: boolean;
}

export interface AISettings {
  autoReplyEnabled: boolean;
  defaultHandler: HandlerType;
  geminiApiKey: string;
  escalationRules: EscalationRule[];
  platforms: {
    facebook: { enabled: boolean; pageName: string; mode: 'DEMO' };
    instagram: { enabled: boolean; accountName: string; mode: 'DEMO' };
    tiktok: { enabled: boolean; shopName: string; mode: 'DEMO' };
  };
}

export type ActivePage = 'dashboard' | 'inbox' | 'products' | 'settings';
