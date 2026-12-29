import React, { useEffect, useState } from 'react';
import {
  Award,
  Bot,
  Brain,
  CheckCircle2,
  Compass,
  Crown,
  ExternalLink,
  History,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  fetchPlayLifetimeProduct,
  isNativeAndroidBillingAvailable,
  openPlayStoreOrders,
  PLAY_STORE_APP_URL,
  purchaseLifetimePro,
  restorePlayPurchases,
} from '../services/playBillingService';

interface ProLifetimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPro: boolean;
  onUnlocked: () => void;
}

const PRO_BENEFITS = [
  {
    icon: Compass,
    color: 'text-emerald-400',
    title: 'Triple Screen (Alexander Elder)',
    desc: 'Análise das 3 Telas (Maré EMA13, Onda EFI2 e Execução) para estudo técnico completo.',
  },
  {
    icon: Award,
    color: 'text-amber-400',
    title: 'Minervini 8-Check Institucional',
    desc: 'Checklist automático dos 8 critérios de tendência, força relativa e referências de risco.',
  },
  {
    icon: Brain,
    color: 'text-indigo-400',
    title: 'IA & Modelos (Machine Learning Ensemble)',
    desc: 'Projeção estatística quantitativa com peso das variáveis e comparação de modelos.',
  },
  {
    icon: Bot,
    color: 'text-cyan-400',
    title: 'Agente RL (Q-Learning)',
    desc: 'Simulador de aprendizado por reforço com curva de equity e histórico de decisões.',
  },
  {
    icon: History,
    color: 'text-purple-400',
    title: 'Backtest Completo (5 Anos)',
    desc: 'Histórico detalhado de simulações no setup IFR2, taxa de acerto, Profit Factor e drawdown.',
  },
  {
    icon: TrendingUp,
    color: 'text-sky-400',
    title: 'Fluxo Institucional (Big Players)',
    desc: 'Leitura de volume relativo, saldo de agressão e comportamento de fluxo na B3.',
  },
  {
    icon: Newspaper,
    color: 'text-rose-400',
    title: 'Notícias da B3 & Sentimento IA (NLP)',
    desc: 'Manchetes atualizadas do ativo na bolsa brasileira com pontuação automática de sentimento.',
  },
];

export const ProLifetimeModal: React.FC<ProLifetimeModalProps> = ({
  isOpen,
  onClose,
  isPro,
  onUnlocked,
}) => {
  const [formattedPrice, setFormattedPrice] = useState<string>('R$ 29,99');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);
  const isAndroidNative = isNativeAndroidBillingAvailable();

  useEffect(() => {
    if (!isOpen) return;
    setFeedback(null);
    let mounted = true;

    fetchPlayLifetimeProduct().then((product) => {
      if (mounted && product?.formattedPrice) {
        setFormattedPrice(product.formattedPrice);
      }
    });

    return () => {
      mounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBuy = async () => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const outcome = await purchaseLifetimePro();
      if (outcome.isPro) {
        onUnlocked();
        setFeedback({
          type: 'success',
          text: 'Monitor B3 PRO Vitalício ativado com sucesso! Todos os módulos quantitativos estão liberados.',
        });
      } else if (outcome.pending) {
        setFeedback({
          type: 'info',
          text: outcome.message || 'Pagamento pendente no Google Play.',
        });
      } else if (outcome.canceled) {
        setFeedback({
          type: 'info',
          text: 'Compra cancelada. Você pode desbloquear quando desejar.',
        });
      } else {
        setFeedback({
          type: 'error',
          text: outcome.message || 'Não foi possível concluir a compra no momento.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    setFeedback(null);
    try {
      const res = await restorePlayPurchases();
      if (res.isPro) {
        onUnlocked();
        setFeedback({
          type: 'success',
          text: 'Compra vitalícia encontrada na sua conta Google Play! Acesso PRO restaurado.',
        });
      } else if (res.error) {
        setFeedback({ type: 'error', text: res.error });
      } else {
        setFeedback({
          type: 'info',
          text: 'Nenhuma compra anterior encontrada nesta conta Google Play.',
        });
      }
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-lg shadow-2xl shadow-amber-950/40 flex flex-col max-h-[92vh] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/25 flex-shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                  Pagamento Único • Sem Mensalidade
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight">
                Monitor B3 PRO Vitalício
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Status / Price Card */}
          {isPro ? (
            <div className="p-4 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-extrabold text-emerald-300">Acesso PRO Vitalício Ativo</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Todos os 7 módulos institucionais, modelos de IA e backtests de 5 anos estão desbloqueados permanentemente.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" /> Pague uma única vez, use para sempre
                </span>
                <p className="text-xs text-slate-400 mt-1">
                  Scanner B3, Gráficos Fibonacci, Valuation e Guia Didático continuam 100% gratuitos.
                </p>
              </div>
              <div className="text-left sm:text-right flex-shrink-0">
                <div className="text-2xl font-black text-amber-400 font-mono leading-none">
                  {formattedPrice}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                  Compra única no Google Play
                </div>
              </div>
            </div>
          )}

          {/* Feedback banner */}
          {feedback && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold border ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : feedback.type === 'error'
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                  : 'bg-blue-950/60 border-blue-500/50 text-blue-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Features List */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              O que você desbloqueia no PRO Vitalício:
            </p>
            <div className="grid grid-cols-1 gap-2">
              {PRO_BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/90"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Security & Educational Disclaimer */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Checkout 100% seguro via Google Play Billing</span>
            </div>
            <p className="leading-relaxed">
              Sem renovação automática ou taxas recorrentes. Software estritamente analítico e educacional para estudo do mercado brasileiro (B3) — não constitui recomendação de investimento.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 space-y-2.5">
          {!isPro && (
            isAndroidNative ? (
              <button
                type="button"
                onClick={handleBuy}
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-[0.99] disabled:opacity-60 text-slate-950 font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                <span>
                  {isLoading
                    ? 'Abrindo Google Play...'
                    : `Desbloquear PRO Vitalício (${formattedPrice})`}
                </span>
              </button>
            ) : (
              <a
                href={PLAY_STORE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition"
              >
                <span>Abrir no Google Play Android ({formattedPrice})</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )
          )}

          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={handleRestore}
              disabled={isRestoring}
              className="text-slate-300 hover:text-amber-300 inline-flex items-center gap-1.5 font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
              <span>{isRestoring ? 'Verificando...' : 'Restaurar compra'}</span>
            </button>

            <button
              type="button"
              onClick={openPlayStoreOrders}
              className="text-slate-400 hover:text-white inline-flex items-center gap-1 transition cursor-pointer"
            >
              <span>Histórico Google Play</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
