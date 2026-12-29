import React from 'react';
import { Crown, Lock, Sparkles } from 'lucide-react';

interface ProGateOverlayProps {
  moduleTitle: string;
  moduleSubtitle: string;
  highlights: string[];
  ticker: string;
  onUnlockClick: () => void;
}

export const ProGateOverlay: React.FC<ProGateOverlayProps> = ({
  moduleTitle,
  moduleSubtitle,
  highlights,
  ticker,
  onUnlockClick,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/20 p-5 sm:p-7 shadow-xl">
      <div className="max-w-xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
          <Lock className="w-3.5 h-3.5" />
          <span>Módulo Exclusivo • Monitor B3 PRO Vitalício</span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            {moduleTitle} — <span className="text-blue-400 font-mono">{ticker}</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {moduleSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left pt-1">
          {highlights.map((item) => (
            <div
              key={item}
              className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 flex items-start gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onUnlockClick}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-95 text-slate-950 font-extrabold rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition cursor-pointer"
          >
            <Crown className="w-4 h-4" />
            <span>Desbloquear PRO Vitalício (Pagamento Único)</span>
          </button>
          <span className="text-[11px] text-slate-400">
            Sem mensalidade • Libera todos os 7 módulos institucionais e de IA para sempre
          </span>
        </div>
      </div>
    </div>
  );
};
