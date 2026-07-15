'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Box, Zap, ArrowUpRight, ArrowDownRight, Minus, AlertCircle } from 'lucide-react';

interface PriceData {
  id: number;
  item_id: string;
  item_name: string;
  rap: number;
  value: number;
  created_at: string;
}

export default function Home() {
  const [data, setData] = useState<PriceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<string>('Super Super Happy Face');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const { data: priceHistory, error } = await supabase
        .from('price_history')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error:', error);
      } else if (priceHistory) {
        setData(priceHistory);
      }
      setLoading(false);
    }

    fetchData();
  }, []);

  // Filter data berdasarkan item yang dipilih
  const filteredData = data.filter((item) =>
    item.item_name.toLowerCase().includes(selectedItem.toLowerCase())
  );

  const chartData = filteredData.map((item) => ({
    ...item,
    time: new Date(item.created_at).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    }),
  }));

  const uniqueItems = Array.from(new Set(data.map((item) => item.item_name)));

  // --- 🧠 ALGORITMA PREDIKSI & STATISTIK ---
  const latestPoint = filteredData[filteredData.length - 1];
  const previousPoint = filteredData.length > 1 ? filteredData[filteredData.length - 2] : null;

  let signal = 'HOLD';
  let signalColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  let signalText = 'Harga Wajar (Stabil)';
  let trendIcon = <Minus className="w-5 h-5" />;
  let rapDiffPercent = 0;

  if (latestPoint) {
    // 1. Hitung selisih RAP vs Value
    rapDiffPercent = ((latestPoint.rap - latestPoint.value) / latestPoint.value) * 100;

    // 2. Penentuan Signal Arbitrase
    if (rapDiffPercent <= -5) {
      signal = 'BUY SIGNAL';
      signalColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      signalText = 'Undervalued (Diskon! RAP lebih murah dari Value Rolimons)';
      trendIcon = <ArrowUpRight className="w-6 h-6 text-emerald-400 animate-bounce" />;
    } else if (rapDiffPercent >= 5) {
      signal = 'SELL SIGNAL';
      signalColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      signalText = 'Overvalued (Harga pasar sedang tinggi/inflated)';
      trendIcon = <ArrowDownRight className="w-6 h-6 text-rose-400" />;
    }

    // 3. Deteksi Momentum dari titik sebelumnya
    if (previousPoint) {
      if (latestPoint.rap > previousPoint.rap) {
        signalText += ' • Momentum: Bullish 🚀';
      } else if (latestPoint.rap < previousPoint.rap) {
        signalText += ' • Momentum: Bearish 📉';
      }
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Roblox Limited Predictor
              </h1>
              <p className="text-slate-400 text-sm mt-1">Real-time market price tracker & algorithm analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl">
            <Box className="w-5 h-5 text-slate-400" />
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
            >
              {uniqueItems.length > 0 ? (
                uniqueItems.map((name) => <option key={name} value={name} className="bg-slate-900 text-slate-200">{name}</option>)
              ) : (
                <option className="bg-slate-900">Menunggu Data...</option>
              )}
            </select>
          </div>
        </div>

        {/* --- KARTU PREDIKSI ALGORITMA (NEW!) --- */}
        {!loading && latestPoint && (
          <div className={`p-6 rounded-2xl border ${signalColor} transition-all duration-300 shadow-lg`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-slate-950/50 border border-white/5 mt-1">
                  <Zap className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-950/60 border border-white/10">
                      Algo Prediction
                    </span>
                    <h3 className="text-2xl font-black tracking-tight">{signal}</h3>
                  </div>
                  <p className="text-sm mt-1.5 opacity-90 font-medium flex items-center gap-1.5">
                    {signalText}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6 bg-slate-950/40 px-5 py-3 rounded-xl border border-white/5 self-start md:self-center">
                <div>
                  <span className="text-xs text-slate-400 block">RAP vs Value</span>
                  <span className={`text-lg font-bold ${rapDiffPercent < 0 ? 'text-emerald-400' : rapDiffPercent > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {rapDiffPercent > 0 ? `+${rapDiffPercent.toFixed(1)}%` : `${rapDiffPercent.toFixed(1)}%`}
                  </span>
                </div>
                <div className="h-8 w-[1px] bg-white/10"></div>
                <div>
                  <span className="text-xs text-slate-400 block">Current RAP</span>
                  <span className="text-lg font-bold text-slate-100">{latestPoint.rap.toLocaleString()} R$</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- KARTU GRAFIK --- */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-200">Pergerakan Harga RAP (Recent Average Price)</h2>
            <p className="text-sm text-slate-400">Grafik riwayat harga otomatis diperbarui setiap 3 jam</p>
          </div>

          {loading ? (
            <div className="h-80 flex flex-col items-center justify-center text-slate-400 gap-3">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <p>Mengambil data dari cloud Supabase...</p>
            </div>
          ) : chartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem' }} labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }} />
                  <Line type="monotone" dataKey="rap" name="RAP (Robux)" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} activeDot={{ r: 8, stroke: '#047857', strokeWidth: 2 }} />
                  <Line type="monotone" dataKey="value" name="Value (Rolimons)" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
              Belum ada riwayat harga untuk barang ini di database.
            </div>
          )}
        </div>

      </div>
    </main>
  );
}