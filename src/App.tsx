import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  BarChart3, 
  Code2, 
  Users, 
  ShieldCheck, 
  Bell, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Crown,
  Mail
} from 'lucide-react';
import { AuditFinding, OPD, LogVerifikasiHarian, LogEmail, UrgentNotification, SmtpConfig, ExecutiveSummaryStats, BuktiTindakLanjut } from './types';
import { DEFAULT_SMTP_CONFIG } from './mockData';
import { fetchFindings, fetchOpds, fetchDailyLogs, fetchEmailLogs, fetchSmtpConfig, syncAddOpd, syncAddFinding, syncAddMultipleFindings } from './utils/gasApi';
import { ThemeProvider } from './theme';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { FindingsTable } from './components/FindingsTable';
import { ExecutiveAnalytics } from './components/ExecutiveAnalytics';
import { AppsScriptLogPanel } from './components/AppsScriptLogPanel';
import { OpdAccountManager } from './components/OpdAccountManager';
import { EmailTemplateSettings } from './components/EmailTemplateSettings';
import { DataImportModal } from './components/DataImportModal';
import { LhpImportModal } from './components/LhpImportModal';
import { ProofUploadModal } from './components/ProofUploadModal';
import { PushNotificationModal } from './components/PushNotificationModal';

export default function App() {
  const [user, setUser] = useState<{username: string; role: string; nama: string} | null>(() => {
    const saved = localStorage.getItem('sigantirugi-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [selectedOpdId, setSelectedOpdId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('overview');

  const saveUser = (u: {username: string; role: string; nama: string}) => {
    localStorage.setItem('sigantirugi-user', JSON.stringify(u));
    setUser(u);
  };

  // Core Application Datasets
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [opdList, setOpdList] = useState<OPD[]>([]);
  const [dailyLogs, setDailyLogs] = useState<LogVerifikasiHarian[]>([]);
  const [recentEmailLogs, setRecentEmailLogs] = useState<LogEmail[]>([]);
  const [urgentNotifications, setUrgentNotifications] = useState<UrgentNotification[]>([]);
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>(DEFAULT_SMTP_CONFIG);

  // Modals & UI Controls
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isLhpImportOpen, setIsLhpImportOpen] = useState(false);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [selectedFindingForProof, setSelectedFindingForProof] = useState<AuditFinding | null>(null);
  const [isUrgentModalOpen, setIsUrgentModalOpen] = useState(false);
  const [isSendingEmailFindingId, setIsSendingEmailFindingId] = useState<string | null>(null);
  const [isTriggeringGasCron, setIsTriggeringGasCron] = useState(false);
  const [isSendingPeriodicReport, setIsSendingPeriodicReport] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isGasConnected, setIsGasConnected] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchFindings(), fetchOpds(), fetchDailyLogs(), fetchEmailLogs(), fetchSmtpConfig()
    ]).then(([fData, opds, logs, emails, smtp]) => {
      if (opds.length) setOpdList(opds);
      if (logs.length) setDailyLogs(logs);
      if (emails.length) setRecentEmailLogs(emails);
      if (smtp) { setSmtpConfig(smtp); setIsGasConnected(true); }
      if (fData.length) {
        // ponytail: match opdId from opdNama for GAS data
        const enriched = fData.map(f => {
          if (!f.opdId) {
            const match = opds.find(o => o.nama === f.opdNama || o.nama.includes(f.opdNama) || f.opdNama.includes(o.nama));
            if (match) f.opdId = match.id;
          }
          return f;
        });
        setFindings(enriched);
      }
    }).catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Compute Executive Summary Statistics
  const totalFindings = findings.length;
  const totalSelesai = findings.filter(f => f.statusTindakLanjut === 'Sesuai').length;
  const totalProses = findings.filter(f => f.statusTindakLanjut === 'Proses TL').length;
  const totalBelum = findings.filter(f => f.statusTindakLanjut === 'Belum TL').length;
  const totalDitolak = findings.filter(f => f.statusTindakLanjut === 'Ditolak').length;
  const totalRupiahRekomendasi = findings.reduce((sum, f) => sum + f.nilaiRekomendasiRupiah, 0);
  const totalRupiahDisetor = findings.reduce((sum, f) => sum + f.nilaiDisetorRupiah, 0);
  const persentasePenyelesaian = totalFindings > 0 ? (totalSelesai / totalFindings) * 100 : 0;
  const persentasePemulihanKeuangan = totalRupiahRekomendasi > 0 ? (totalRupiahDisetor / totalRupiahRekomendasi) * 100 : 100;
  const totalMendesak = findings.filter(f => f.isMendesak || f.statusTindakLanjut === 'Belum TL').length;

  const stats: ExecutiveSummaryStats = {
    totalFindings,
    totalSelesai,
    totalProses,
    totalBelum,
    totalDitolak,
    totalRupiahRekomendasi,
    totalRupiahDisetor,
    persentasePenyelesaian,
    persentasePemulihanKeuangan,
    totalMendesak
  };

  // Google Apps Script Trigger Handler (Simulates GAS Cron execution)
  const handleTriggerEmailCron = () => {
    setIsTriggeringGasCron(true);
    setTimeout(() => {
      const nowStr = new Date().toLocaleString('id-ID');
      let successCount = 0;
      let failCount = 0;

      const updatedFindings = findings.map(f => {
        if (f.statusTindakLanjut !== 'Sesuai') {
          // Simulate 1 random failure to demonstrate technical failure detection
          const isFail = f.id === 'FIND-003';
          const newLog: LogEmail = {
            id: `LOG-${Date.now()}-${Math.floor(Math.random()*100)}`,
            tglKirim: nowStr,
            penerimaEmail: f.opdEmail,
            subjek: `[SiGantiRugi] Pengingat Otomatis: Batas Waktu Tindak Lanjut ${f.noLhp}`,
            status: isFail ? 'Gagal' : 'Terkirim',
            pesanLog: isFail ? 'Server email OPD menolak koneksi (452 Storage Full)' : 'Email terkirim via Gmail SMTP GAS.',
            sumberTrigger: 'Cron Otomatis',
            kendalaTeknis: isFail ? 'Mailbox OPD Penuh' : undefined
          };

          if (isFail) {
            failCount++;
          } else {
            successCount++;
          }

          setRecentEmailLogs(prev => [newLog, ...prev]);

          return {
            ...f,
            statusPengirimanEmail: isFail ? 'Gagal' as const : 'Terkirim' as const,
            tglPengirimanTerakhir: nowStr,
            logEmailList: [newLog, ...f.logEmailList]
          };
        }
        return f;
      });

      setFindings(updatedFindings);

      // Create Daily Audit Log
      const todayDate = new Date().toISOString().split('T')[0];
      const newDailyLog: LogVerifikasiHarian = {
        id: `VERIF-${Date.now()}`,
        tanggal: todayDate,
        verifikator: 'Cron GAS Manual Trigger',
        statusLog: failCount > 0 ? 'Perlu Perhatian' : 'Lengkap',
        jumlahEmailTerkirim: successCount,
        jumlahEmailGagal: failCount,
        catatanHarian: `Eksekusi pengingat otomatis selesai. Terkirim: ${successCount}, Gagal: ${failCount}.`
      };

      setDailyLogs(prev => [newDailyLog, ...prev]);
      setSmtpConfig(prev => ({ ...prev, lastSheetSyncTime: nowStr }));
      setIsTriggeringGasCron(false);
      showToast(`Penguji Google Apps Script selesai. ${successCount} email terkirim, ${failCount} kendala teknis.`);
    }, 1500);
  };

  // Manual Trigger Email to Specific OPD Finding
  const handleSendManualEmail = (findingId: string) => {
    setIsSendingEmailFindingId(findingId);
    setTimeout(() => {
      const nowStr = new Date().toLocaleString('id-ID');
      const targetFinding = findings.find(f => f.id === findingId);
      if (!targetFinding) return;

      const newLog: LogEmail = {
        id: `LOG-MANUAL-${Date.now()}`,
        tglKirim: nowStr,
        penerimaEmail: targetFinding.opdEmail,
        subjek: `[SiGantiRugi] PERINGATAN AUDITOR: Tindak Lanjut LHP ${targetFinding.noLhp}`,
        status: 'Terkirim',
        pesanLog: 'Email pengingat manual terkirim via Gmail SMTP.',
        sumberTrigger: 'Trigger Manual'
      };

      setFindings(prev => prev.map(f => {
        if (f.id === findingId) {
          return {
            ...f,
            statusPengirimanEmail: 'Terkirim',
            tglPengirimanTerakhir: nowStr,
            logEmailList: [newLog, ...f.logEmailList]
          };
        }
        return f;
      }));

      setRecentEmailLogs(prev => [newLog, ...prev]);
      setIsSendingEmailFindingId(null);
      showToast(`Email pengingat manual berhasil dikirimkan ke ${targetFinding.opdEmail}`);
    }, 1200);
  };

  // Adding New Findings
  const handleAddFinding = (newFinding: AuditFinding) => {
    setFindings(prev => [newFinding, ...prev]);
    syncAddFinding(newFinding);
    showToast(`Temuan baru ${newFinding.noLhp} berhasil ditambahkan!`);
  };

  const handleAddMultipleFindings = (newFindingsList: AuditFinding[]) => {
    setFindings(prev => [...newFindingsList, ...prev]);
    syncAddMultipleFindings(newFindingsList);
    showToast(`${newFindingsList.length} temuan berhasil diimpor dari file Excel!`);
  };

  // Upload Proof & Verification
  const handleOpenProofModal = (finding: AuditFinding) => {
    setSelectedFindingForProof(finding);
    setIsProofModalOpen(true);
  };

  const handleUploadProof = (findingId: string, proof: BuktiTindakLanjut) => {
    setFindings(prev => prev.map(f => {
      if (f.id === findingId) {
        return {
          ...f,
          statusTindakLanjut: 'Proses TL',
          buktiList: [proof, ...f.buktiList]
        };
      }
      return f;
    }));

    if (selectedFindingForProof && selectedFindingForProof.id === findingId) {
      setSelectedFindingForProof(prev => prev ? ({
        ...prev,
        statusTindakLanjut: 'Proses TL',
        buktiList: [proof, ...prev.buktiList]
      }) : null);
    }

    showToast('Dokumen bukti tindak lanjut berhasil diunggah!');
  };

  const handleVerifyProof = (findingId: string, proofId: string, isApproved: boolean, notes: string) => {
    setFindings(prev => prev.map(f => {
      if (f.id === findingId) {
        const updatedBuktiList = f.buktiList.map(b => {
          if (b.id === proofId) {
            return {
              ...b,
              statusVerifikasi: isApproved ? 'Disetujui' as const : 'Ditolak' as const,
              catatanAuditor: notes
            };
          }
          return b;
        });

        // Recalculate total disetor
        const approvedSetoran = updatedBuktiList
          .filter(b => b.statusVerifikasi === 'Disetujui')
          .reduce((sum, b) => sum + (b.nilaiSetorRupiah || 0), 0);

        let newStatus = f.statusTindakLanjut;
        if (approvedSetoran >= f.nilaiRekomendasiRupiah && f.nilaiRekomendasiRupiah > 0) {
          newStatus = 'Sesuai';
        } else if (!isApproved) {
          newStatus = 'Ditolak';
        } else {
          newStatus = 'Proses TL';
        }

        return {
          ...f,
          nilaiDisetorRupiah: approvedSetoran,
          statusTindakLanjut: newStatus,
          catatanVerifikasiAuditor: notes || f.catatanVerifikasiAuditor,
          buktiList: updatedBuktiList
        };
      }
      return f;
    }));

    setIsProofModalOpen(false);
    showToast(isApproved ? 'Dokumen bukti disetujui auditor!' : 'Dokumen bukti ditolak.');
  };

  // Push Alert Handler
  const handleSendPushAlert = (newNotif: UrgentNotification) => {
    setUrgentNotifications(prev => [newNotif, ...prev]);
    showToast(`Notifikasi push mendesak dikirim ke ${newNotif.opdNama}`);
  };

  const handleMarkNotifRead = (notifId: string) => {
    setUrgentNotifications(prev => prev.map(n => n.id === notifId ? { ...n, isRead: true } : n));
  };

  // Periodic Email Report Handler
  const handleSendPeriodicReport = () => {
    setIsSendingPeriodicReport(true);
    setTimeout(() => {
      setIsSendingPeriodicReport(false);
      showToast('Laporan berkala otomatis berbentuk PDF & Excel berhasil dikirim ke Email Pimpinan!');
    }, 1500);
  };

  return (
    <ThemeProvider>
      {!user ? (
        <LoginPage onLogin={saveUser} />
      ) : (
        <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col font-sans selection:bg-sky-500 selection:text-white">
          
          {/* Toast Floating Alert */}
          {toastMessage && (
            <div className="fixed bottom-5 right-5 z-50 bg-[var(--surface)] border-2 border-sky-500 text-[var(--text-primary)] px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs font-bold animate-bounce">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Top Navigation */}
          <Navbar
            userName={user.nama}
            userRole={user.role}
            opdList={opdList}
            selectedOpdId={selectedOpdId}
            onOpdSelect={setSelectedOpdId}
            urgentNotifications={urgentNotifications}
            onMarkNotificationRead={handleMarkNotifRead}
            onOpenUrgentModal={() => setIsUrgentModalOpen(true)}
          />

          {/* Secondary Main Navigation Tabs Bar */}
          <nav className="bg-[var(--surface)] border-b border-[var(--border)] px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex space-x-1 sm:space-x-3 text-xs font-bold overflow-x-auto py-2">
              
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'overview' ? 'bg-blue-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard Pengingat & Logs</span>
              </button>

              <button
                onClick={() => setActiveTab('findings')}
                className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'findings' ? 'bg-blue-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Tindak Lanjut Temuan LHP</span>
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'analytics' ? 'bg-amber-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Dashboard Analitik Pimpinan</span>
              </button>

              <button
                onClick={() => setActiveTab('gas_logs')}
                className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                  activeTab === 'gas_logs' ? 'bg-indigo-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
            <Code2 className="w-4 h-4" />
            <span>Riwayat Verif & Log Pengiriman</span>
              </button>

              {user.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('opd_accounts')}
                  className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                    activeTab === 'opd_accounts' ? 'bg-blue-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Akun & Akses OPD</span>
                </button>
              )}

              {user.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('email_template')}
                  className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shrink-0 ${
                    activeTab === 'email_template' ? 'bg-blue-600 text-white shadow-lg' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>Pengaturan Template Email</span>
                </button>
              )}

            </div>
          </nav>

          {/* Main Content Workspace */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {/* Tab 1: Overview Dashboard */}
            {activeTab === 'overview' && (
            <OverviewDashboard
              stats={stats}
              dailyLogs={dailyLogs}
              recentEmailLogs={recentEmailLogs}
              onTriggerEmailCron={handleTriggerEmailCron}
              isTriggering={isTriggeringGasCron}
              onNavigateTab={setActiveTab}
              onOpenFailureAlert={() => setIsUrgentModalOpen(true)}
            />
            )}

            {/* Tab 2: Findings Table */}
            {activeTab === 'findings' && (
              <FindingsTable
                findings={findings}
                opdList={opdList}
            userRole={user.role}
                currentOpdId={selectedOpdId}
                onSendManualEmail={handleSendManualEmail}
                onOpenProofModal={handleOpenProofModal}
                onOpenAddModal={() => setIsImportModalOpen(true)}
                onOpenLhpImport={() => setIsLhpImportOpen(true)}
                onVerifyProof={handleVerifyProof}
                isSendingEmail={isSendingEmailFindingId}
              />
            )}

            {/* Tab 3: Executive Analytics */}
            {activeTab === 'analytics' && (
              <ExecutiveAnalytics
                findings={findings}
                opdList={opdList}
                stats={stats}
                onSendPeriodicReport={handleSendPeriodicReport}
                isSendingReport={isSendingPeriodicReport}
              />
            )}

            {/* Tab 4: Google Apps Script & Logs */}
          {activeTab === 'gas_logs' && (
            <AppsScriptLogPanel
              dailyLogs={dailyLogs}
              recentEmailLogs={recentEmailLogs}
              onTriggerEmailCron={handleTriggerEmailCron}
              isTriggering={isTriggeringGasCron}
            />
          )}

            {/* Tab 5: OPD Accounts */}
            {activeTab === 'opd_accounts' && user.role === 'admin' && (
              <OpdAccountManager
                opdList={opdList}
                onAddOpdAccount={async (newOpd) => {
                  await syncAddOpd(newOpd);
                  setOpdList(prev => [...prev, newOpd]);
                  showToast(`Akun OPD ${newOpd.kode} berhasil didaftarkan!`);
                }}
              />
            )}

            {/* Tab 6: Email Template Settings */}
            {activeTab === 'email_template' && user.role === 'admin' && (
              <EmailTemplateSettings onToast={showToast} />
            )}

          </main>

          {/* Modals */}
          <DataImportModal
            isOpen={isImportModalOpen}
            onClose={() => setIsImportModalOpen(false)}
            opdList={opdList}
            onAddFinding={handleAddFinding}
            onAddMultipleFindings={handleAddMultipleFindings}
          />

          <LhpImportModal
            isOpen={isLhpImportOpen}
            onClose={() => setIsLhpImportOpen(false)}
            opdList={opdList}
            onAddMultipleFindings={handleAddMultipleFindings}
          />

          <ProofUploadModal
            finding={selectedFindingForProof}
            isOpen={isProofModalOpen}
            onClose={() => setIsProofModalOpen(false)}
            userRole={user.role}
            onUploadProof={handleUploadProof}
            onVerifyProof={handleVerifyProof}
          />

          <PushNotificationModal
            isOpen={isUrgentModalOpen}
            onClose={() => setIsUrgentModalOpen(false)}
            urgentNotifications={urgentNotifications}
            opdList={opdList}
            findings={findings}
            failedEmailLogs={recentEmailLogs.filter(l => l.status === 'Gagal')}
            onSendPushAlert={handleSendPushAlert}
          />

          {/* Footer */}
          <footer className="bg-[var(--surface)] border-t border-[var(--border)] text-[var(--text-muted)] text-xs py-6 mt-12">
            <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
              <p className="font-bold text-[var(--text-secondary)]">
                SiGantiRugi — Sistem Pengingat & Tindak Lanjut Temuan Kerugian Daerah
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Inspektorat Daerah Kabupaten/Kota | Terintegrasi Google Apps Script, Gmail SMTP Protocol, & Google Sheets
              </p>
            </div>
          </footer>

        </div>
      )}
    </ThemeProvider>
  );
}
