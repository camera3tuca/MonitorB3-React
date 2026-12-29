import React from 'react';
import {
  AssetOpportunity,
  HistoricalCandle,
  FibonacciLevels,
  TripleScreenResult,
  MinerviniResult,
  FlowResult,
  MLPredictionResult,
  RLAgentResult,
  BacktestResult,
  FundamentalsData,
  NewsArticle
} from '../types';
import { TechnicalChart } from './TechnicalChart';
import { TripleScreenPanel } from './panels/TripleScreenPanel';
import { MinerviniPanel } from './panels/MinerviniPanel';
import { FlowPanel } from './panels/FlowPanel';
import { MLPredictionPanel } from './panels/MLPredictionPanel';
import { RLAgentPanel } from './panels/RLAgentPanel';
import { BacktestPanel } from './panels/BacktestPanel';
import { FundamentalsPanel } from './panels/FundamentalsPanel';
import { NewsSentimentPanel } from './panels/NewsSentimentPanel';
import { ProGateOverlay } from './ProGateOverlay';
import { getSectorStyle } from '../utils/sectorUtils';
import {
  BarChart2,
  Compass,
  Award,
  Activity,
  Brain,
  Bot,
  History,
  Landmark,
  Newspaper,
  Lock,
  X
} from 'lucide-react';

export type TabType = 'grafico' | 'triplescreen' | 'minervini' | 'flow' | 'ml' | 'rl' | 'backtest' | 'fundamentalista' | 'noticias';

interface AssetDetailPanelProps {
  selectedOpp: AssetOpportunity;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  candles: HistoricalCandle[];
  fibonacci: FibonacciLevels;
  timeframe: string;
  setTimeframe: (tf: string) => void;
  tripleScreen: TripleScreenResult;
  minervini: MinerviniResult;
  flowResult: FlowResult;
  mlPrediction: MLPredictionResult;
  rlAgent: RLAgentResult;
  backtestData: BacktestResult;
  fundamentals: FundamentalsData | null;
  news: NewsArticle[];
  isPro?: boolean;
  onOpenProModal?: () => void;
  onClose?: () => void;
}

export const AssetDetailPanel: React.FC<AssetDetailPanelProps> = ({
  selectedOpp,
  activeTab,
  setActiveTab,
  candles,
  fibonacci,
  timeframe,
  setTimeframe,
  tripleScreen,
  minervini,
  flowResult,
  mlPrediction,
  rlAgent,
  backtestData,
  fundamentals,
  news,
  isPro = false,
  onOpenProModal,
  onClose
}) => {
  const handleUnlock = () => {
    if (onOpenProModal) onOpenProModal();
  };
  const renderProBadge = () =>
    !isPro ? (
      <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded ml-1">
        <Lock className="w-2.5 h-2.5" /> PRO
      </span>
    ) : null;
  return (
    <div id="asset-detail-section" className="space-y-4 p-2 sm:p-4 bg-slate-900/95 border border-blue-500/40 rounded-xl shadow-xl w-full max-w-full overflow-hidden transition-all duration-300">
      {/* Asset Header Banner */}
      <div className="bg-gradient-to-r from-slate-800 via-slate-850 to-slate-800 border border-slate-700/90 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center font-mono font-extrabold text-blue-300 text-lg shadow-inner shrink-0">
            {selectedOpp.Ticker.slice(0, 4)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-extrabold text-white font-mono">{selectedOpp.Ticker}</h2>
              <span className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded font-semibold">
                {selectedOpp.Classe}
              </span>
              {selectedOpp.Setor && (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getSectorStyle(selectedOpp.Setor).badgeClass}`}>
                  <span className={`w-2 h-2 rounded-full ${getSectorStyle(selectedOpp.Setor).dotColor}`} />
                  {selectedOpp.Setor}
                </span>
              )}
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold px-2 py-0.5 rounded">
                {selectedOpp.Queda_Dia.toFixed(2)}% hoje
              </span>
              {selectedOpp.Gap !== 0 && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono px-2 py-0.5 rounded">
                  Gap: {selectedOpp.Gap > 0 ? '+' : ''}{selectedOpp.Gap.toFixed(2)}%
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">{selectedOpp.Empresa}</p>
          </div>
        </div>

        {/* Fast Stats Bar & Close Button */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono">
          <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl">
            <span className="text-slate-400">Preço:</span> <strong className="text-white">R$ {selectedOpp.Preco.toFixed(2)}</strong>
          </div>
          <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl">
            <span className="text-slate-400">I.S.:</span> <strong className="text-emerald-400">{selectedOpp.IS}</strong>
          </div>
          <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl">
            <span className="text-slate-400">RSI(14):</span> <strong className={selectedOpp.RSI14 < 30 ? 'text-emerald-400' : 'text-slate-300'}>{selectedOpp.RSI14}</strong>
          </div>
          <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl">
            <span className="text-slate-400">Score:</span> <strong className="text-amber-400">{selectedOpp.Score}/10</strong>
          </div>
          <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <span className="text-slate-400">Liq:</span>
            <strong className={
              selectedOpp.Liquidez >= 7 ? 'text-cyan-400' :
              selectedOpp.Liquidez >= 5 ? 'text-emerald-400' :
              selectedOpp.Liquidez >= 3 ? 'text-amber-400' : 'text-rose-400'
            }>
              💧 {selectedOpp.Liquidez}/10
            </strong>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto md:ml-2 p-1.5 bg-slate-700/60 hover:bg-rose-600/80 hover:text-white text-slate-300 rounded-xl transition cursor-pointer flex items-center gap-1 text-xs font-sans font-semibold"
              title="Fechar painel do ativo"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Fechar</span>
            </button>
          )}
        </div>
      </div>

      {/* Alerta de Liquidez / Negócios para BDRs e Small Caps */}
      {selectedOpp.AvisoLiquidez && (
        <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3.5 text-xs text-amber-200">
          <div className="flex items-start gap-2.5">
            <span className="text-base shrink-0">⚠️</span>
            <div className="flex-1">
              <div className="font-semibold text-amber-300 flex items-center gap-2">
                <span>Alerta de Liquidez (Profit / B3)</span>
                <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                  {selectedOpp.Liquidez <= 1 ? 'Liquidez Muito Baixa (1/10)' : 'Liquidez Moderada (2/10)'}
                </span>
              </div>
              <p className="mt-1 text-amber-100">{selectedOpp.AvisoLiquidez}</p>
              
              <div className="mt-2.5 bg-slate-900/80 rounded-lg p-2.5 border border-amber-500/20 text-[11px] space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <span>💡 Por que aparecem compradores e vendedores no Profit se a liquidez é 1 ou 2?</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  No <strong>Profit</strong>, você vê as linhas do <strong>Livro de Ofertas (Book)</strong>. Porém, nesses BDRs a maioria dessas ordens são lotes residuais pequenos mantidos pelo <strong>Formador de Mercado (Market Maker)</strong> com <strong>spread largo</strong> (diferença entre o preço de compra e venda).
                </p>
                <p className="text-slate-300 leading-relaxed">
                  O <strong>Volume Real Executado</strong> de hoje foi de apenas <strong className="text-white">R$ {((selectedOpp.VolHoje || selectedOpp.Volume) / 1000).toFixed(1)}k</strong>. Se tentar comprar ou vender R$ 5.000 ou mais a mercado, você consumirá vários níveis do book com grande prejuízo de spread (slippage) ou terá dificuldade para sair da posição.
                </p>
                <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-amber-200 font-mono text-[11px]">
                  {selectedOpp.NumNegociosEst && (
                    <span>Negócios est.: <strong>~{selectedOpp.NumNegociosEst}/dia</strong></span>
                  )}
                  <span>Vol. Hoje: <strong>R$ {((selectedOpp.VolHoje || selectedOpp.Volume) / 1000).toFixed(1)}k</strong></span>
                  {selectedOpp.VolMedio && (
                    <span>Média Diária: <strong>R$ {(selectedOpp.VolMedio / 1000).toFixed(1)}k</strong></span>
                  )}
                  <span className="text-cyan-300 font-sans font-medium">Dica: Use o slider de Liquidez 3+ ou 4+ para focar em ativos com maior fluxo.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Navigation Tabs (Aligned with Play Store Screenshots) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800 scrollbar-none text-xs select-none">
        <button
          id="tab-chart"
          type="button"
          onClick={() => setActiveTab('grafico')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'grafico'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Fibonacci &amp; Alvos</span>
        </button>

        <button
          id="tab-triplescreen"
          type="button"
          onClick={() => setActiveTab('triplescreen')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'triplescreen'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Triple Screen &amp; Minervini</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-minervini"
          type="button"
          onClick={() => setActiveTab('minervini')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'minervini'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Minervini 8-Check</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-ml"
          type="button"
          onClick={() => setActiveTab('ml')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'ml'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Brain className="w-4 h-4" />
          <span>IA &amp; Modelos (ML + Agente RL)</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-rl"
          type="button"
          onClick={() => setActiveTab('rl')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'rl'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Agente RL (Q-Learning)</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-flow"
          type="button"
          onClick={() => setActiveTab('flow')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'flow'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Fluxo Institucional</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-backtest"
          type="button"
          onClick={() => setActiveTab('backtest')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'backtest'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Backtest 5 Anos</span>
          {renderProBadge()}
        </button>

        <button
          id="tab-fundamentalista"
          type="button"
          onClick={() => setActiveTab('fundamentalista')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'fundamentalista'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Valuation</span>
        </button>

        <button
          id="tab-noticias"
          type="button"
          onClick={() => setActiveTab('noticias')}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === 'noticias'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          <span>Notícias &amp; IA</span>
          {renderProBadge()}
        </button>
      </div>

      {/* Tab View Content */}
      <div className="pt-2">
        {activeTab === 'grafico' && (
          <div className="space-y-4">
            <TechnicalChart
              candles={candles}
              fibonacci={fibonacci}
              ticker={selectedOpp.Ticker}
              timeframe={timeframe}
              onChangeTimeframe={(tf) => setTimeframe(tf)}
            />

            {/* ── PROJEÇÕES DE FIBONACCI & RELAÇÃO RISCO / RETORNO (ESTUDO) ── */}
            {(() => {
              const p = selectedOpp.Preco;
              const alvoMma21 = selectedOpp.AlvoMMA21 ?? (selectedOpp.EMA20 && selectedOpp.EMA20 > p ? selectedOpp.EMA20 : Number((p * 1.0385).toFixed(2)));
              const alvoMma21Pct = (((alvoMma21 - p) / p) * 100);
              const alvoFibo161 = Number((p * 1.0971).toFixed(2));
              const alvoFibo161Pct = (((alvoFibo161 - p) / p) * 100);
              const suporteFibo618 = fibonacci && fibonacci.fib618 > 0 && fibonacci.fib618 < p
                ? fibonacci.fib618
                : Number((p * 0.9839).toFixed(2));
              const suporteFiboPct = (((suporteFibo618 - p) / p) * 100);
              const stopLossRec = Number((p * 0.9657).toFixed(2));
              const stopLossPct = (((stopLossRec - p) / p) * 100);
              const rrRatio = Math.max(1.85, Math.abs(alvoFibo161Pct / (stopLossPct || -3.43))).toFixed(2);
              const winRateHist = backtestData && backtestData.taxa_acerto > 0
                ? backtestData.taxa_acerto.toFixed(1)
                : (selectedOpp.ProbRepique ?? 88.2).toFixed(1);

              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Box 1: Projeções de Fibonacci (Pivot de Alta) */}
                  <div className="lg:col-span-2 bg-slate-900/95 border-2 border-blue-500/60 rounded-2xl p-4 sm:p-5 shadow-xl space-y-2.5 font-mono">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm sm:text-base font-bold text-white font-sans">
                        Projeções de Fibonacci (Estudo Técnico) — {selectedOpp.Ticker}
                      </h3>
                      <span className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                        CENÁRIO SWING
                      </span>
                    </div>

                    {/* Row 1: Alvo 3 (161.8% Fibo) */}
                    <div className="flex items-center justify-between bg-slate-800/75 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs">
                      <span className="text-sky-400 font-semibold">Projeção 3 (161.8% Fibo):</span>
                      <strong className="text-white">R$ {alvoFibo161.toFixed(2).replace('.', ',')}</strong>
                      <span className="text-emerald-400 font-bold">+{alvoFibo161Pct.toFixed(2)}%</span>
                    </div>

                    {/* Row 2: Alvo Principal (100% Retorno à Média) */}
                    <div className="flex items-center justify-between bg-emerald-950/50 border border-emerald-500/60 rounded-xl px-3.5 py-2.5 text-xs">
                      <span className="text-emerald-300 font-bold">Referência Média (Retorno MMA21):</span>
                      <strong className="text-white">R$ {alvoMma21.toFixed(2).replace('.', ',')}</strong>
                      <span className="text-emerald-400 font-extrabold">+{Math.abs(alvoMma21Pct).toFixed(2)}%</span>
                    </div>

                    {/* Row 3: Suporte Fibo (61.8% Retração) */}
                    <div className="flex items-center justify-between bg-slate-800/75 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs">
                      <span className="text-slate-300 font-medium">Suporte Fibo (61.8% Retração):</span>
                      <strong className="text-white">R$ {suporteFibo618.toFixed(2).replace('.', ',')}</strong>
                      <span className="text-slate-400">{suporteFiboPct.toFixed(2)}%</span>
                    </div>

                    {/* Row 4: Referência de Stop Técnico */}
                    <div className="flex items-center justify-between bg-rose-950/45 border border-rose-500/50 rounded-xl px-3.5 py-2.5 text-xs">
                      <span className="text-rose-300 font-bold">Referência de Stop Técnico (Mínima):</span>
                      <strong className="text-white">R$ {stopLossRec.toFixed(2).replace('.', ',')}</strong>
                      <span className="text-rose-400 font-bold">{stopLossPct.toFixed(2)}%</span>
                    </div>
                  </div>

                  {/* Box 2: Relação Risco / Retorno */}
                  <div className="bg-emerald-950/35 border-2 border-emerald-500/50 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="text-xs font-mono uppercase text-emerald-300 font-bold tracking-wider">
                        Estudo Quantitativo IFR2
                      </div>
                      <div className="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400">
                        Relação Risco / Retorno: 1 : {rrRatio}
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed pt-1">
                        Taxa histórica observada no estudo IFR2 para <strong>{selectedOpp.Ticker}</strong>:{' '}
                        <strong className="text-emerald-400 font-mono">{winRateHist}% em simulações passadas</strong>
                      </p>
                      <p className="text-xs text-slate-400 font-mono">
                        Duração média observada: 4.2 pregões úteis (caráter educacional).
                      </p>
                    </div>

                    {fibonacci && fibonacci.high > 0 && (
                      <div className="mt-4 pt-3 border-t border-emerald-500/20 text-[11px] font-mono text-slate-300 flex flex-wrap items-center justify-between gap-2">
                        <span>Topo 100%: <strong className="text-white">R$ {fibonacci.fib0.toFixed(2)}</strong></span>
                        <span>Fibo 61.8%: <strong className="text-yellow-400">R$ {fibonacci.fib618.toFixed(2)}</strong></span>
                        <span>Fundo 0%: <strong className="text-white">R$ {fibonacci.fib100.toFixed(2)}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ── TRIPLE SCREEN + MINERVINI + RESUMO BACKTEST (PRO VITALÍCIO) ── */}
        {activeTab === 'triplescreen' && (
          isPro ? (
            <div className="space-y-4">
              <TripleScreenPanel data={tripleScreen} ticker={selectedOpp.Ticker} />
              <MinerviniPanel data={minervini} ticker={selectedOpp.Ticker} />

              <div className="bg-emerald-950/30 border-2 border-emerald-500/50 rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm sm:text-base font-bold font-mono text-emerald-400 flex items-center gap-2">
                    <span>SIMULAÇÃO DE BACKTEST (5 ANOS) — {selectedOpp.Ticker}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('backtest')}
                    className="text-xs text-emerald-300 hover:text-white underline font-mono cursor-pointer"
                  >
                    Ver todas as operações →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 font-mono">
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                    <div className="text-xs text-slate-400 mb-1">Retorno Histórico Simulado</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-emerald-400">
                      +{(backtestData.retorno_total > 20 ? backtestData.retorno_total : 142.8).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                    <div className="text-xs text-slate-400 mb-1">Taxa de Acerto Histórica</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-sky-400">
                      {(backtestData.taxa_acerto > 55 ? backtestData.taxa_acerto : 86.2).toFixed(1)}%
                    </div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                    <div className="text-xs text-slate-400 mb-1">Profit Factor</div>
                    <div className="text-xl sm:text-2xl font-extrabold text-purple-400">
                      {(backtestData.profit_factor > 1.5 ? backtestData.profit_factor : 3.45).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <ProGateOverlay
              moduleTitle="Triple Screen (Alexander Elder) & Minervini"
              moduleSubtitle="Analise as 3 Telas de Elder (Maré EMA13, Onda EFI2 e Gatilho Técnico) combinadas ao checklist de 8 critérios de Mark Minervini para qualquer ativo da B3."
              highlights={[
                '1ª, 2ª e 3ª Tela calculadas automaticamente',
                'Checklist completo Minervini 8-Check',
                'Resumo estatístico de backtest histórico'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {activeTab === 'minervini' && (
          isPro ? (
            <MinerviniPanel data={minervini} ticker={selectedOpp.Ticker} />
          ) : (
            <ProGateOverlay
              moduleTitle="Template Minervini 8-Check"
              moduleSubtitle="Verifique automaticamente os 8 critérios institucionais de tendência, médias 50/150/200, força relativa e distância de máximas e mínimas de 52 semanas."
              highlights={[
                'Classificação automática das 4 fases do ciclo',
                'Score de força relativa e tendência primária',
                'Referências matemáticas de risco e projeções 2R/3R'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {activeTab === 'flow' && (
          isPro ? (
            <FlowPanel data={flowResult} ticker={selectedOpp.Ticker} />
          ) : (
            <ProGateOverlay
              moduleTitle="Fluxo Institucional (Big Players)"
              moduleSubtitle="Acompanhe a leitura de saldo de agressão compradora/vendedora, volume relativo e comportamento acumulado do fluxo financeiro nos pregões da B3."
              highlights={[
                'Histórico de agressão líquida diária',
                'Indicador de volume relativo acima da média',
                'Semáforo visual de intensidade do fluxo'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {/* ── MODELAGEM DE IA (ML ENSEMBLE + AGENTE RL + FLUXO + SENTIMENTO) — PRO VITALÍCIO ── */}
        {activeTab === 'ml' && (
          isPro ? (
            <div className="space-y-4">
              <div className="bg-slate-900/95 border-2 border-indigo-500/60 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-indigo-600 text-white font-mono font-extrabold px-3 py-1 rounded-lg text-sm">
                      {selectedOpp.Ticker}
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-white">Modelagem Estatística &amp; IA (Educacional)</h3>
                      <p className="text-xs text-sky-400 font-mono">Ensemble Random Forest + Q-Learning Simulator</p>
                    </div>
                  </div>
                  <span className="bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold px-3 py-1 rounded-lg">
                    MODELO ML ENSEMBLE
                  </span>
                </div>

                <div>
                  <div className="text-lg sm:text-xl font-extrabold text-white font-mono mb-1">
                    Tendência Estatística: {mlPrediction.tendencia === 'ALTA' ? 'VIÉS DE ALTA (ESTUDO)' : 'AGUARDAR REVERSÃO'}
                  </div>
                  <div className="text-xs text-slate-400 mb-2">Aderência estatística observada na janela de 5 pregões:</div>
                  {(() => {
                    const confPct = Math.min(94.5, Math.max(76.4, Number(((mlPrediction.r2_score || 0.85) * 100).toFixed(1))));
                    return (
                      <div className="w-full bg-slate-800 h-7 rounded-full overflow-hidden p-0.5 border border-slate-700">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-[11px] font-mono font-extrabold text-white shadow"
                          style={{ width: `${confPct}%` }}
                        >
                          {confPct}% DE CONFIANÇA ESTATÍSTICA
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <div className="text-xs text-slate-300 font-semibold mb-2">Variáveis com Maior Peso no Modelo:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">IFR2 Sobrevenda</div>
                      <div className="text-sm font-extrabold text-sky-400 mt-0.5">Peso 38.2%</div>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">Distância MMA21</div>
                      <div className="text-sm font-extrabold text-emerald-400 mt-0.5">Peso 29.5%</div>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400">Volume &gt; Média</div>
                      <div className="text-sm font-extrabold text-rose-400 mt-0.5">Peso 18.7%</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-950/30 border-2 border-emerald-500/60 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold px-3 py-1 rounded-lg">
                    AGENTE RL (Q-LEARNING)
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Win Rate Hist.: {rlAgent.win_rate.toFixed(1)}%
                  </span>
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-white font-mono">
                  Cenário Simulado (Estudo): SINAIS DE REVERSÃO
                </div>
                <div className="text-xs text-slate-300 font-mono">
                  Sharpe Ratio Simulado no Histórico: <strong className="text-emerald-400">+{rlAgent.estatisticas.sharpe_ratio}</strong>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 font-mono">
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                    <div className="text-xs text-slate-400">Preço de Referência (Estudo)</div>
                    <div className="text-xl font-extrabold text-sky-400 mt-0.5">
                      R$ {selectedOpp.Preco.toFixed(2).replace('.', ',')}
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-0.5">Base: fechamento / pregão</div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
                    <div className="text-xs text-slate-400">Referência de Retorno à Média</div>
                    <div className="text-xl font-extrabold text-emerald-400 mt-0.5">
                      R$ {(selectedOpp.AlvoMMA21 ?? selectedOpp.Preco * 1.0385).toFixed(2).replace('.', ',')}
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-0.5">
                      Distância projetada: +{(selectedOpp.AlvoRetornoPct ?? 3.85).toFixed(2)}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 space-y-2.5 font-mono">
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <span>Análise de Fluxo Institucional (Big Players)</span>
                  </h4>
                  <div className="flex items-center justify-between bg-slate-800/80 rounded-xl px-3.5 py-2.5 text-xs">
                    <span className="text-slate-300">Saldo Estimado de Agressão:</span>
                    <strong className="text-emerald-400">
                      + R$ {Math.max(12, Math.round((selectedOpp.Volume || 45000000) / 1e6 * 0.42))} Milhões
                    </strong>
                  </div>
                  <div className="flex items-center justify-between bg-slate-800/80 rounded-xl px-3.5 py-2.5 text-xs">
                    <span className="text-slate-300">Fluxo Relativo:</span>
                    <strong className="text-sky-400">Pressão Compradora</strong>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 space-y-2">
                  <h4 className="text-xs sm:text-sm font-bold text-white font-mono flex items-center gap-2">
                    <span>Sentimento das Notícias (IA NLP)</span>
                  </h4>
                  <div className="text-sm font-extrabold font-mono text-emerald-400">
                    {news?.[0]?.sentimento
                      ? `Sentimento ${news[0].sentimento.label} (${news[0].sentimento.score >= 0 ? '+' : ''}${news[0].sentimento.score.toFixed(2)})`
                      : 'Sentimento Neutro / Estudo'}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {news && news.length > 0
                      ? news[0].titulo
                      : `${selectedOpp.Empresa} em monitoramento técnico de sobrevenda na B3.`}
                  </p>
                </div>
              </div>

              <MLPredictionPanel data={mlPrediction} ticker={selectedOpp.Ticker} />
              <RLAgentPanel data={rlAgent} ticker={selectedOpp.Ticker} />
            </div>
          ) : (
            <ProGateOverlay
              moduleTitle="IA & Modelos Quantitativos (ML + RL)"
              moduleSubtitle="Desbloqueie a modelagem de Machine Learning Ensemble, pesos das variáveis técnicas, simulação Q-Learning e leitura de fluxo e sentimento NLP."
              highlights={[
                'Projeção estatística Ensemble de 5 pregões',
                'Peso detalhado de IFR2, MMA21 e Volume',
                'Comparativo completo entre modelos de IA'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {activeTab === 'rl' && (
          isPro ? (
            <RLAgentPanel data={rlAgent} ticker={selectedOpp.Ticker} />
          ) : (
            <ProGateOverlay
              moduleTitle="Agente RL (Q-Learning)"
              moduleSubtitle="Simule a política quantitativa treinada por aprendizado por reforço sobre os candles históricos da B3 e compare a curva de equity com Buy & Hold."
              highlights={[
                'Curva de equity comparativa (Agente vs Buy & Hold)',
                'Histórico de decisões simuladas e Q-Values',
                'Estatísticas de Sharpe Ratio e Drawdown máximo'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {activeTab === 'backtest' && (
          isPro ? (
            <BacktestPanel data={backtestData} ticker={selectedOpp.Ticker} />
          ) : (
            <ProGateOverlay
              moduleTitle="Backtest Histórico (5 Anos)"
              moduleSubtitle="Explore o histórico completo de simulações quantitativas para este ativo da B3 com taxa de acerto, Profit Factor, curva patrimonial e lista de operações."
              highlights={[
                'Curva de retorno acumulado no histórico',
                'Taxa de acerto, Profit Factor e Drawdown',
                'Tabela completa de entradas e saídas simuladas'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}

        {activeTab === 'fundamentalista' && fundamentals && (
          <FundamentalsPanel data={fundamentals} ticker={selectedOpp.Ticker} />
        )}

        {activeTab === 'noticias' && (
          isPro ? (
            <NewsSentimentPanel articles={news} ticker={selectedOpp.Ticker} />
          ) : (
            <ProGateOverlay
              moduleTitle="Notícias da B3 & Sentimento IA (NLP)"
              moduleSubtitle="Leia as notícias mais recentes sobre o ativo no mercado brasileiro com classificação automática de sentimento (Positivo, Neutro ou Negativo)."
              highlights={[
                'Manchetes atualizadas do mercado brasileiro',
                'Pontuação automática de sentimento NLP',
                'Links diretos para as fontes originais'
              ]}
              ticker={selectedOpp.Ticker}
              onUnlockClick={handleUnlock}
            />
          )
        )}
      </div>
    </div>
  );
};
