import React from 'react';
import { 
  Crown, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  PieChart as PieIcon, 
  TrendingUp, 
  ShieldCheck, 
  Building, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { AuditFinding, ExecutiveSummaryStats, OPD } from '../types';
import { exportExecutivePdf, exportFindingsToExcel } from '../utils/exportUtils';

interface ExecutiveAnalyticsProps {
  findings: AuditFinding[];
  opdList: OPD[];
  stats: ExecutiveSummaryStats;
  onSendPeriodicReport: () => void;
  isSendingReport: boolean;
}

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

export const ExecutiveAnalytics: React.FC<ExecutiveAnalyticsProps> = ({
  findings,
  opdList,
  stats,
  onSendPeriodicReport,
  isSendingReport
}) => {
  const formatRp = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  // Data for Jenis Temuan Pie Chart
  const categoryCountMap: { [key: string]: number } = {};
  findings.forEach(f => {
    const jenis = f.jenisTemuan || f.kategori || 'Temuan Keuangan';
    categoryCountMap[jenis] = (categoryCountMap[jenis] || 0) + 1;
  });
  const categoryData = Object.keys(categoryCountMap).map(k => ({
    name: k,
    value: categoryCountMap[k]
  }));

  // Data for OPD Recovery Bar Chart
  const opdChartData = opdList.map(opd => {
    const opdFindings = findings.filter(f => f.opdId === opd.id);
    const totalRek = opdFindings.reduce((sum, f) => sum + f.nilaiRekomendasiRupiah, 0);
    const totalDisetor = opdFindings.reduce((sum, f) => sum + f.nilaiDisetorRupiah, 0);
    return {
      nama: opd.kode,
      Rekomendasi: totalRek / 1000000, // In Millions
      Disetor: totalDisetor / 1000000
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner Pimpinan */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 border border-amber-800/40 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Crown className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                Dashboard Analitik Eksekutif Kerugian Daerah & LHP
              </h2>
              <p className="text-xs text-amber-200/80 mt-1">
                Laporan Komprehensif Bagi Kepala Daerah / Sekda / Kepala Inspektorat Daerah
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => exportExecutivePdf(findings, stats)}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg transition flex items-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>Cetak PDF Laporan</span>
            </button>
            <button
              onClick={() => exportFindingsToExcel(findings)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg transition flex items-center space-x-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Ekspor Excel XLSX</span>
            </button>
            <button
              onClick={onSendPeriodicReport}
              disabled={isSendingReport}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg transition flex items-center space-x-2 disabled:opacity-50"
            >
              <span>{isSendingReport ? 'Mengirim...' : 'Kirim Laporan Ke Email Pimpinan'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Temuan Audit</span>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{stats.totalFindings}</div>
          <span className="text-xs text-emerald-600 font-bold block mt-1">
            {stats.persentasePenyelesaian.toFixed(1)}% Tingkat Penyelesaian
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Target Rekomendasi (Rp)</span>
          <div className="text-xl font-extrabold text-slate-900 mt-2">{formatRp(stats.totalRupiahRekomendasi)}</div>
          <span className="text-xs text-slate-400 block mt-1">Seluruh LHP Aktif</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Kerugian Daerah Disetor (Rp)</span>
          <div className="text-xl font-extrabold text-emerald-600 mt-2">{formatRp(stats.totalRupiahDisetor)}</div>
          <span className="text-xs text-emerald-700 font-bold block mt-1">
            {stats.persentasePemulihanKeuangan.toFixed(1)}% Telah Disetor ke Kasda
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Sisa Tunggakan (Rp)</span>
          <div className="text-xl font-extrabold text-rose-600 mt-2">
            {formatRp(Math.max(0, stats.totalRupiahRekomendasi - stats.totalRupiahDisetor))}
          </div>
          <span className="text-xs text-rose-600 font-bold block mt-1">Belum Disetor</span>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart: Recovery per OPD in Millions */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            Perbandingan Kerugian Rekomendasi vs Disetor per OPD (dalam Juta Rp)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Grafik analisis realisasi pengembalian ganti rugi daerah per Perangkat Daerah
          </p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={opdChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="nama" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} unit=" Jt" />
                <Tooltip 
                  formatter={(val: any) => [`Rp ${Number(val).toFixed(1)} Juta`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Rekomendasi" fill="#f59e0b" name="Target Rekomendasi" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Disetor" fill="#10b981" name="Telah Disetor" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Kategori Temuan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Komposisi Jenis Temuan</h3>
            <p className="text-xs text-slate-500 mb-2">Sebaran Temuan Keuangan & Temuan Administratif LHP</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {categoryData.map((cat, i) => (
              <div key={cat.name} className="flex items-center justify-between text-slate-600">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span>{cat.name}</span>
                </div>
                <span className="font-bold text-slate-900">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* OPD Kinerja Table Ranking */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Tabel Peringkat Kepatuhan & Kinerja Penyelesaian OPD
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-y border-slate-200 font-bold uppercase text-[10px] text-slate-500">
              <tr>
                <th className="py-3 px-4">Nama OPD</th>
                <th className="py-3 px-4">Total Temuan</th>
                <th className="py-3 px-4">Selesai (Sesuai)</th>
                <th className="py-3 px-4 text-right">Rekomendasi Rp</th>
                <th className="py-3 px-4 text-right">Disetor Rp</th>
                <th className="py-3 px-4 text-center">Tingkat Pemulihan %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {opdList.map((opd) => {
                const opdFindings = findings.filter(f => f.opdId === opd.id);
                const totalRek = opdFindings.reduce((sum, f) => sum + f.nilaiRekomendasiRupiah, 0);
                const totalDisetor = opdFindings.reduce((sum, f) => sum + f.nilaiDisetorRupiah, 0);
                const recoveryPct = totalRek > 0 ? (totalDisetor / totalRek) * 100 : 100;

                return (
                  <tr key={opd.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{opd.nama}</td>
                    <td className="py-3 px-4 font-semibold">{opdFindings.length}</td>
                    <td className="py-3 px-4 text-emerald-600 font-bold">
                      {opdFindings.filter(f => f.statusTindakLanjut === 'Sesuai').length}
                    </td>
                    <td className="py-3 px-4 text-right">{formatRp(totalRek)}</td>
                    <td className="py-3 px-4 text-right text-emerald-600 font-bold">{formatRp(totalDisetor)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        recoveryPct >= 100 ? 'bg-emerald-100 text-emerald-800' :
                        recoveryPct >= 50 ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {recoveryPct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
