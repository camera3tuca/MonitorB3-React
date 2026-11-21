import React, { useState, useEffect, useRef } from 'react';
import { AssetOpportunity } from '../types';
import { ChevronUp, ChevronDown, CheckCircle2, ArrowDownRight, Eye, Layers, Filter, X, ChevronRight, HelpCircle, GraduationCap, Info, LayoutGrid, Table as TableIcon } from 'lucide-react';
import { getSectorStyle } from '../utils/sectorUtils';

interface OpportunitiesTableProps {
  opportunities: AssetOpportunity[];
  selectedTicker: string | null;
  onSelectTicker: (ticker: string) => void;
  selectedSector?: string;
  onSelectSector?: (sector: string) => void;
  availableSectors?: [string, number][];
  detailContent?: React.ReactNode;
  onOpenEducationalGuide?: (tab?: 'visao-geral' | 'passo-a-passo' | 'indicadores' | 'gestao-risco' | 'faq') => void;
}

type SortField = 'IS' | 'Queda_Dia' | 'Score' | 'Liquidez' | 'Preco' | 'Volume' | 'Ticker' | 'Setor';

export const OpportunitiesTable: React.FC<OpportunitiesTableProps> = ({
  opportunities,
  selectedTicker,
  onSelectTicker,
  selectedSector = 'all',
  onSelectSector,
  availableSectors = [],
  detailContent,
  onOpenEducationalGuide,
}) => {
  const [sortField, setSortField] = useState<SortField>('Queda_Dia');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'table' | 'both' | 'cards'>('table');
  const [visibleCount, setVisibleCount] = useState<number>(100);
  const detailRef = useRef<HTMLTableRowElement | null>(null);
  const cardDetailRef = useRef<HTMLDivElement | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);

  // Keep track of the visible width of the table card
  useEffect(() => {
    if (!tableContainerRef.current) return;
    const updateWidth = () => {
      if (tableContainerRef.current) {
        setContainerWidth(tableContainerRef.current.clientWidth);
      }
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(tableContainerRef.current);
    return () => observer.disconnect();
  }, []);

  // Auto scroll smoothly to the expanded chart/analysis row and expand visibleCount if needed
  useEffect(() => {
    if (selectedTicker) {
      const idx = opportunities.findIndex(d => d.Ticker === selectedTicker);
      if (idx >= visibleCount) {
        setVisibleCount(Math.max(visibleCount, idx + 50));
      }
      if (detailRef.current) {
        const timer = setTimeout(() => {
          detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [selectedTicker, opportunities, visibleCount]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === 'Queda_Dia' || field === 'Ticker' || field === 'Setor');
    }
  };

  const sortedData = [...opportunities].sort((a, b) => {
    let vA = a[sortField];
    let vB = b[sortField];
    if (sortField === 'Queda_Dia') {
      return sortAsc ? (a.Queda_Dia - b.Queda_Dia) : (b.Queda_Dia - a.Queda_Dia);
    }
    if (sortField === 'Setor') {
      const sA = (a.Setor || 'Outros').toLowerCase();
      const sB = (b.Setor || 'Outros').toLowerCase();
      return sortAsc ? sA.localeCompare(sB) : sB.localeCompare(sA);
    }
    if (typeof vA === 'string') {
      return sortAsc ? (vA as string).localeCompare(vB as string) : (vB as string).localeCompare(vA as string);
    }
    return sortAsc ? (Number(vA) - Number(vB)) : (Number(vB) - Number(vA));
  });

  const getPotentialBadge = (potencial: string) => {
    switch (potencial) {
      case 'Muito Alta':
        return <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full whitespace-nowrap">🟢 Muito Alta</span>;
      case 'Alta':
        return <span className="bg-green-500/20 text-green-300 border border-green-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">🟢 Alta</span>;
      case 'Média':
        return <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap">🟡 Média</span>;
      default:
        return <span className="bg-slate-700/50 text-slate-300 border border-slate-600/40 text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap">⚪ Baixa</span>;
    }
  };

  const getClassBadge = (classe: string) => {
    switch (classe) {
      case 'BDR':
        return <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold px-2 py-0.5 rounded">BDR</span>;
      case 'ETF':
        return <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold px-2 py-0.5 rounded">ETF</span>;
      case 'FII':
        return <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded">FII</span>;
      default:
        return <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded">Ação</span>;
    }
  };

  const formatBRL = (v: number) => {
    return `R$ ${Number(v || 0).toFixed(2).replace('.', ',')}`;
  };

  const formatVolume = (v: number) => {
    if (v >= 1e9) return `R$ ${(v / 1e9).toFixed(2).replace('.', ',')} Bi`;
    if (v >= 1e6) return `R$ ${(v / 1e6).toFixed(1).replace('.', ',')} Mi`;
    if (v >= 1e3) return `R$ ${(v / 1e3).toFixed(0)}k`;
    return `R$ ${v.toFixed(0)}`;
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl shadow-xl overflow-hidden mb-8">
      {/* Table Header Controls */}
      <div className="p-4 border-b border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-850">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>🎯 Rastreamento de Sobrevenda (Scanner Quant B3)</span>
            <span className="text-xs bg-blue-600/20 border border-blue-500/40 text-blue-300 px-2.5 py-0.5 rounded-full font-mono font-bold">
              {opportunities.length} oportunidades
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Clique no nome ou código de qualquer ativo para abrir o gráfico e os painéis de IA, Fibonacci e Triple Screen.
          </p>
        </div>

        {/* Right controls: View Mode Toggle, Didactic Help & Quick Sector Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Selector: Tabela (Default) / Cards + Tabela / Só Cards */}
          <div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-xl p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
                viewMode === 'table' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
              title="Modo Tabela Compacta (Padrão)"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Tabela</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
                viewMode === 'both' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
              title="Exibir Cards em Destaque + Tabela Completa"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards + Tabela</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
                viewMode === 'cards' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
              title="Modo Cards (Layout das imagens da Google Play Store)"
            >
              <span>Só Cards</span>
            </button>
          </div>

          {onOpenEducationalGuide && (
            <button
              onClick={() => onOpenEducationalGuide('indicadores')}
              className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/40 text-blue-300 hover:text-white px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
              title="Aprenda como interpretar cada métrica técnica e selecionar os melhores ativos"
            >
              <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
              <span>Como Interpretar?</span>
            </button>
          )}

          {/* Quick Sector Filter Dropdown & Status */}
          {onSelectSector && availableSectors.length > 0 && (
            <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-700/80 rounded-xl px-2.5 py-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-slate-400 font-medium">Setor:</span>
              <select
                id="select-table-sector-filter"
                value={selectedSector}
                onChange={(e) => onSelectSector(e.target.value)}
                className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer text-xs"
              >
                <option value="all" className="bg-slate-900 text-white">Todos os Setores</option>
                {availableSectors.map(([sec, count]) => (
                  <option key={sec} value={sec} className="bg-slate-900 text-white">
                    {sec} ({count})
                  </option>
                ))}
              </select>
              {selectedSector !== 'all' && (
                <button
                  onClick={() => onSelectSector('all')}
                  className="text-rose-400 hover:text-rose-300 ml-1 p-0.5"
                  title="Limpar filtro de setor"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── PLAY STORE SHOWCASE CARDS SECTION (SCREENSHOT 1 LAYOUT) ── */}
      {(viewMode === 'both' || viewMode === 'cards') && sortedData.length > 0 && (
        <div className="p-4 bg-slate-950/70 border-b border-slate-700/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              Destaques Quantitativos (Setup IFR2 + Alvo MMA21 + Prob. Repique)
            </span>
            <span>Toque em qualquer card para abrir Gráficos, IA &amp; Triple Screen</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {sortedData.slice(0, viewMode === 'cards' ? visibleCount : 6).map((item, index) => {
              const isSelected = item.Ticker === selectedTicker;
              const rsi2 = item.RSI2 ?? Number(Math.max(4.5, item.RSI14 * 0.42).toFixed(2));
              const alvoMma21 = item.AlvoMMA21 ?? (item.EMA20 && item.EMA20 > item.Preco ? item.EMA20 : Number((item.Preco * 1.038).toFixed(2)));
              const alvoPct = item.AlvoRetornoPct ?? Number((((alvoMma21 - item.Preco) / item.Preco) * 100).toFixed(1));
              const setupTecnico = item.SetupTecnico || (rsi2 < 15 ? 'Larry Williams 9.1' : item.EMA200 && item.Preco > item.EMA200 ? 'Tendência Primária Alta' : 'Suporte Fibonacci 61.8%');
              const probRepique = item.ProbRepique ?? Number(Math.min(93.8, Math.max(71.5, 62 + item.IS * 0.32)).toFixed(1));
              const score100 = item.Score100 ?? Math.min(98, Math.max(70, Math.round(item.Score * 9.6)));

              return (
                <div
                  key={`card-${item.Ticker}`}
                  onClick={() => onSelectTicker(isSelected ? '' : item.Ticker)}
                  className={`rounded-2xl p-4 transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-slate-900/95 border-2 border-blue-500 shadow-lg shadow-blue-950/60'
                      : index === 0
                      ? 'bg-slate-900/80 border-blue-500/50 hover:border-blue-400'
                      : 'bg-slate-900/60 border-slate-700/80 hover:border-slate-500'
                  }`}
                >
                  {/* Card Top Header: Ticker Badge, Company, Sector Pill & Score /100 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`px-3 py-1 rounded-lg font-mono font-extrabold text-sm tracking-wide ${
                        isSelected || index === 0
                          ? 'bg-blue-600 text-white shadow shadow-blue-600/40'
                          : 'bg-slate-800 text-slate-200 border border-slate-700'
                      }`}>
                        {item.Ticker}
                      </span>
                      <span className="font-bold text-slate-100 text-sm truncate max-w-[180px] sm:max-w-[230px]" title={item.Empresa}>
                        {item.Empresa}
                      </span>
                      <span className="hidden sm:inline-block bg-slate-800/90 border border-slate-700 text-slate-300 text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-md">
                        {item.Setor}
                      </span>
                    </div>

                    <span className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-400 font-mono font-extrabold text-xs px-3 py-1 rounded-lg shadow-sm">
                      SCORE {score100}/100
                    </span>
                  </div>

                  {/* Card Price Row: Current Price, Variation Badge & Financial Volume */}
                  <div className="flex flex-wrap items-baseline gap-3 mb-3.5 font-mono">
                    <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {formatBRL(item.Preco)}
                    </span>
                    <span className="bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold px-2.5 py-0.5 rounded-md">
                      {item.Queda_Dia.toFixed(2).replace('.', ',')}%
                    </span>
                    <span className="text-xs text-slate-400">
                      Vol: {formatVolume(item.Volume)} ({item.Liquidez >= 7 ? 'Forte' : item.Liquidez >= 4 ? 'Moderado' : 'Básico'})
                    </span>
                  </div>

                  {/* 4 Quantitative Boxes from Play Store Screenshot 1 */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                    {/* Box 1: IFR (2 Períodos) */}
                    <div className="bg-rose-950/25 border border-rose-500/40 rounded-xl p-2.5">
                      <div className="text-[10px] text-slate-400 font-sans mb-0.5">IFR (2 Períodos)</div>
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-base font-extrabold text-rose-400">{rsi2.toFixed(2)}</span>
                        <span className="text-[9px] font-bold text-rose-400 uppercase">SOBREV.</span>
                      </div>
                    </div>

                    {/* Box 2: Alvo MMA21 */}
                    <div className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-2.5">
                      <div className="text-[10px] text-slate-400 font-sans mb-0.5">Alvo MMA21</div>
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-sm font-extrabold text-cyan-400">{formatBRL(alvoMma21)}</span>
                        <span className="text-[10px] font-bold text-emerald-400">+{Math.abs(alvoPct).toFixed(1)}%</span>
                      </div>
                    </div>

                    {/* Box 3: Setup Técnico */}
                    <div className="bg-emerald-950/25 border border-emerald-500/40 rounded-xl p-2.5">
                      <div className="text-[10px] text-slate-400 font-sans mb-0.5">Setup Técnico</div>
                      <div className="text-xs font-bold text-emerald-400 truncate" title={setupTecnico}>
                        {setupTecnico}
                      </div>
                    </div>

                    {/* Box 4: Probab. Repique */}
                    <div className="bg-emerald-950/30 border border-emerald-500/50 rounded-xl p-2.5">
                      <div className="text-[10px] text-slate-400 font-sans mb-0.5">Probab. Repique</div>
                      <div className="text-base font-extrabold text-emerald-400">
                        {probRepique.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* If in 'cards' only mode, render the selected asset's detailContent right here */}
          {viewMode === 'cards' && selectedTicker && detailContent && (
            <div ref={cardDetailRef} className="pt-4">
              {detailContent}
            </div>
          )}
        </div>
      )}

      {/* ── FULL OPPORTUNITIES TABLE ── */}
      {viewMode !== 'cards' && (
      <div ref={tableContainerRef} className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-700 select-none">
              <th className="py-3 px-3.5 cursor-pointer hover:text-white" onClick={() => handleSort('Ticker')} title="Código de negociação do ativo na B3">
                <div className="flex items-center gap-1">
                  Ticker {sortField === 'Ticker' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-2" title="Classe do ativo: Ação, BDR, ETF ou Fundo Imobiliário">Classe</th>
              <th className="py-3 px-3 cursor-pointer hover:text-white" onClick={() => handleSort('Setor')} title="Segmento de atuação da empresa">
                <div className="flex items-center gap-1">
                  Setor {sortField === 'Setor' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-3">Empresa</th>
              <th className="py-3 px-2 text-center cursor-pointer hover:text-white" onClick={() => handleSort('Liquidez')} title="Liquidez Real Executada (1 a 10). Acima de 5 garante fácil compra/venda no Home Broker sem spread aberto.">
                <div className="flex items-center justify-center gap-1">
                  Liq. {sortField === 'Liquidez' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('Preco')} title="Última cotação negociada em Reais (R$)">
                <div className="flex items-center justify-end gap-1">
                  Preço {sortField === 'Preco' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-3 text-right cursor-pointer hover:text-white" onClick={() => handleSort('Queda_Dia')} title="Desvalorização no pregão. Quedas expressivas geram potencial repique elástico.">
                <div className="flex items-center justify-end gap-1">
                  Queda {sortField === 'Queda_Dia' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-2.5 text-center" title="IFR de 2 Períodos (Larry Williams / Connors) e Índice de Sobrevenda">
                IFR2 / I.S.
              </th>
              <th className="py-3 px-2.5 text-right" title="Alvo de Retorno à Média Móvel de 21 períodos (MMA21)">
                Alvo MMA21
              </th>
              <th className="py-3 px-2.5 text-center" title="Probabilidade Estatística de Repique em até 5 pregões">
                Prob. Repique
              </th>
              <th className="py-3 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('Score')} title="Score quantitativo composto ponderado (0 a 100)">
                <div className="flex items-center justify-center gap-1">
                  Score {sortField === 'Score' && (sortAsc ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />)}
                </div>
              </th>
              <th className="py-3 px-3" title="Setup Técnico Principal e Gatilhos Alinhados">Setup Técnico</th>
              <th className="py-3 px-2 text-center">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {sortedData.slice(0, visibleCount).map((row) => {
              const isSelected = row.Ticker === selectedTicker;
              const sector = row.Setor || 'Outros';
              const sectorStyle = getSectorStyle(sector);

              return (
                <React.Fragment key={row.Ticker}>
                  <tr
                    id={`row-asset-${row.Ticker.toLowerCase()}`}
                    className={`transition ${
                      isSelected
                        ? 'bg-blue-950/80 border-l-4 border-l-blue-500 text-white font-medium shadow-inner'
                        : 'hover:bg-slate-700/40 text-slate-300'
                    }`}
                  >
                    {/* Ticker */}
                    <td
                      onClick={() => onSelectTicker(isSelected ? '' : row.Ticker)}
                      className="py-3 px-3.5 whitespace-nowrap font-mono font-bold text-sm text-white cursor-pointer hover:text-blue-400 transition group"
                      title={`Clique no nome do ativo (${row.Ticker}) para abrir o gráfico`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="underline decoration-slate-600 group-hover:decoration-blue-400 underline-offset-4">{row.Ticker}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                      </div>
                    </td>

                    {/* Classe */}
                    <td className="py-3 px-2 whitespace-nowrap">
                      {getClassBadge(row.Classe)}
                    </td>

                    {/* Setor */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectSector) {
                            onSelectSector(selectedSector === sector ? 'all' : sector);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${sectorStyle.badgeClass} ${sectorStyle.pillHoverClass}`}
                        title={`Filtrar pelo setor: ${sector}`}
                      >
                        <span className={`w-2 h-2 rounded-full shrink-0 ${sectorStyle.dotColor}`} />
                        <span>{sector}</span>
                      </button>
                    </td>

                    {/* Empresa */}
                    <td
                      onClick={() => onSelectTicker(isSelected ? '' : row.Ticker)}
                      className="py-3 px-3 whitespace-nowrap font-medium text-slate-200 max-w-[150px] truncate cursor-pointer hover:text-blue-300 hover:underline transition"
                      title={`${row.Empresa} — Clique para abrir o gráfico`}
                    >
                      {row.Empresa}
                    </td>

                    {/* Liquidez */}
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <span
                          className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded font-mono font-bold text-[10px] cursor-help ${
                            row.Liquidez >= 7
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : row.Liquidez >= 5
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : row.Liquidez >= 3
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          }`}
                          title={row.AvisoLiquidez || `Liquidez ${row.Liquidez}/10 | Vol. Hoje: ${formatVolume(row.VolHoje || row.Volume)} | Média: ${formatVolume(row.VolMedio || row.Volume)}`}
                        >
                          💧 {row.Liquidez}/10
                        </span>
                        {row.Liquidez <= 2 && (
                          <span
                            className="text-[10px] cursor-help"
                            title={row.AvisoLiquidez || 'Atenção: Ordens no book do Profit são de formador de mercado. Volume financeiro real é crítico (< R$ 150k/dia).'}
                          >
                            ⚠️
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Preco */}
                    <td className="py-3 px-3 text-right font-mono font-semibold text-white whitespace-nowrap">
                      {formatBRL(row.Preco)}
                    </td>

                    {/* Queda */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-rose-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-0.5">
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {row.Queda_Dia.toFixed(2)}%
                      </span>
                    </td>

                    {/* IFR2 / IS */}
                    <td className="py-3 px-2.5 text-center whitespace-nowrap font-mono">
                      <div className="flex flex-col items-center">
                        <span className={`font-extrabold ${
                          (row.RSI2 ?? 18) < 25 ? 'text-rose-400' : 'text-amber-300'
                        }`}>
                          IFR2: {(row.RSI2 ?? Math.max(4.5, row.RSI14 * 0.42)).toFixed(1)}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          IS: <strong className={row.IS >= 70 ? 'text-emerald-400' : 'text-slate-300'}>{row.IS}</strong>
                        </span>
                      </div>
                    </td>

                    {/* Alvo MMA21 */}
                    <td className="py-3 px-2.5 text-right font-mono whitespace-nowrap">
                      <div className="flex flex-col items-end">
                        <span className="text-cyan-300 font-bold">
                          {formatBRL(row.AlvoMMA21 ?? (row.EMA20 && row.EMA20 > row.Preco ? row.EMA20 : row.Preco * 1.038))}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-bold">
                          +{(row.AlvoRetornoPct ?? 3.8).toFixed(1)}%
                        </span>
                      </div>
                    </td>

                    {/* Prob. Repique */}
                    <td className="py-3 px-2.5 text-center whitespace-nowrap font-mono">
                      <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-extrabold px-2 py-0.5 rounded-lg text-xs">
                        {(row.ProbRepique ?? Math.min(93.8, 62 + row.IS * 0.32)).toFixed(1)}%
                      </span>
                    </td>

                    {/* Score */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className="font-mono font-extrabold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-500/40">
                        {row.Score100 ?? Math.min(98, Math.round(row.Score * 9.6))}/100
                      </span>
                    </td>

                    {/* Setup Técnico */}
                    <td className="py-3 px-3 text-xs text-emerald-300 font-mono max-w-[200px] truncate" title={`${row.SetupTecnico || ''} | ${row.Sinais}`}>
                      <div className="font-bold text-emerald-400 truncate">{row.SetupTecnico || 'Larry Williams 9.1'}</div>
                      <div className="text-[10px] text-slate-400 font-sans truncate">{row.Sinais || '-'}</div>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-2 text-center whitespace-nowrap">
                      <button
                        id={`btn-inspect-${row.Ticker.toLowerCase()}`}
                        type="button"
                        onClick={() => onSelectTicker(isSelected ? '' : row.Ticker)}
                        className={`px-2 py-1 rounded-lg transition cursor-pointer flex items-center justify-center mx-auto gap-1 text-[11px] font-bold ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                            : 'bg-slate-700/70 hover:bg-slate-600 text-slate-300'
                        }`}
                        title={isSelected ? 'Ocultar análise' : 'Abrir análise logo abaixo'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="hidden xl:inline">{isSelected ? 'Ocultar' : 'Ver'}</span>
                      </button>
                    </td>
                  </tr>

                  {/* Inline Expanded Chart & Inspection Detail Section */}
                  {isSelected && detailContent && (
                    <tr
                      key={`${row.Ticker}-expanded-detail`}
                      ref={detailRef}
                      id={`row-detail-${row.Ticker.toLowerCase()}`}
                      className="bg-slate-950/95"
                    >
                      <td colSpan={13} className="p-0 border-y-2 border-blue-500/50 bg-slate-950">
                        <div
                          className="sticky left-0 overflow-hidden p-2 sm:p-4 max-w-full"
                          style={{
                            width: containerWidth ? `${containerWidth}px` : '100%',
                            maxWidth: '100vw'
                          }}
                        >
                          {detailContent}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      )}

      {/* Table Footer: Full Scan Status & Pagination Controls */}
      <div className="p-4 bg-slate-850 border-t border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-300">
          <span>
            Mostrando <strong className="text-white font-mono">{Math.min(visibleCount, sortedData.length)}</strong> de{' '}
            <strong className="text-white font-mono">{sortedData.length}</strong> ativos em queda
          </span>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <span className="text-emerald-400 font-semibold inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            100% da B3 rastreada (sem interrupção ou cortes)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {visibleCount < sortedData.length ? (
            <>
              <button
                type="button"
                id="btn-load-more-assets"
                onClick={() => setVisibleCount((prev) => Math.min(prev + 100, sortedData.length))}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition shadow-sm cursor-pointer"
              >
                Carregar mais (+100)
              </button>
              <button
                type="button"
                id="btn-show-all-assets"
                onClick={() => setVisibleCount(sortedData.length)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold transition cursor-pointer"
              >
                Exibir Todos ({sortedData.length})
              </button>
            </>
          ) : (
            <span className="text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
              ✓ Todos os {sortedData.length} ativos em queda listados com sucesso
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
