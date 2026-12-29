import { Capacitor, registerPlugin } from '@capacitor/core';

export const PLAY_BILLING_PRODUCTS = {
  LIFETIME_ID: 'monitor_b3_pro_vitalicio',
} as const;

export const PLAY_STORE_PACKAGE = 'com.sciencebit.monitorbolsadevaloresswingtrade';
export const PLAY_STORE_ORDER_HISTORY_URL = 'https://play.google.com/store/account/orderhistory';
export const PLAY_STORE_APP_URL = `https://play.google.com/store/apps/details?id=${PLAY_STORE_PACKAGE}`;

export interface PlayProductInfo {
  productId: string;
  productType: 'inapp';
  title?: string;
  description?: string;
  formattedPrice?: string;
}

interface PlayBillingPluginInterface {
  getProducts(): Promise<{ products: PlayProductInfo[] }>;
  purchase(options: {
    productId: string;
    productType: 'inapp';
  }): Promise<{
    isPro: boolean;
    purchaseState: 'PURCHASED' | 'PENDING' | 'ALREADY_OWNED';
    products?: string[];
  }>;
  restorePurchases(): Promise<{
    isPro: boolean;
    activeProducts: string[];
  }>;
}

const PlayBilling = registerPlugin<PlayBillingPluginInterface>('PlayBilling');

export interface PurchaseOutcome {
  success: boolean;
  isPro: boolean;
  pending?: boolean;
  canceled?: boolean;
  message?: string;
}

export function isNativeAndroidBillingAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function fetchPlayLifetimeProduct(): Promise<PlayProductInfo | null> {
  if (!isNativeAndroidBillingAvailable()) {
    return null;
  }

  try {
    const { products } = await PlayBilling.getProducts();
    for (const item of products || []) {
      if (item.productId === PLAY_BILLING_PRODUCTS.LIFETIME_ID) {
        return item;
      }
    }
    return null;
  } catch (err) {
    console.warn('Não foi possível carregar os detalhes do produto no Google Play:', err);
    return null;
  }
}

export async function purchaseLifetimePro(): Promise<PurchaseOutcome> {
  if (!isNativeAndroidBillingAvailable()) {
    return {
      success: false,
      isPro: false,
      message: 'A compra única vitalícia pelo Google Play está disponível diretamente no aplicativo Android.',
    };
  }

  try {
    const res = await PlayBilling.purchase({
      productId: PLAY_BILLING_PRODUCTS.LIFETIME_ID,
      productType: 'inapp',
    });

    if (res.purchaseState === 'PENDING') {
      return {
        success: true,
        isPro: false,
        pending: true,
        message:
          'Pagamento pendente de confirmação no Google Play. Assim que aprovado, o Monitor B3 PRO Vitalício será liberado automaticamente.',
      };
    }

    return {
      success: Boolean(res.isPro),
      isPro: Boolean(res.isPro),
    };
  } catch (err: any) {
    const code = err?.code || '';
    const msg = err?.message || '';
    if (code === 'USER_CANCELED' || msg.includes('USER_CANCELED') || msg.toLowerCase().includes('cancelad')) {
      return {
        success: false,
        isPro: false,
        canceled: true,
        message: 'Compra cancelada.',
      };
    }
    if (code === 'PRODUCT_NOT_FOUND') {
      return {
        success: false,
        isPro: false,
        message: 'Este produto ainda está sincronizando com o Google Play Console. Tente novamente em alguns minutos.',
      };
    }
    return {
      success: false,
      isPro: false,
      message: msg || 'Não foi possível concluir a compra no Google Play.',
    };
  }
}

export async function restorePlayPurchases(): Promise<{ isPro: boolean; activeProducts: string[]; error?: string }> {
  if (!isNativeAndroidBillingAvailable()) {
    return { isPro: false, activeProducts: [] };
  }

  try {
    const res = await PlayBilling.restorePurchases();
    return {
      isPro: Boolean(res.isPro),
      activeProducts: res.activeProducts || [],
    };
  } catch (err: any) {
    console.warn('Erro ao restaurar compras no Google Play:', err);
    return {
      isPro: false,
      activeProducts: [],
      error: err?.message || 'Não foi possível verificar suas compras no Google Play.',
    };
  }
}

export function openPlayStoreOrders(): void {
  window.open(PLAY_STORE_ORDER_HISTORY_URL, '_blank', 'noopener,noreferrer');
}
