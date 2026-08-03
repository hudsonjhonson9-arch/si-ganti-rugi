import { DEPLOYMENT_URL } from '../mockData';
import type { AuditFinding, OPD, LogVerifikasiHarian, LogEmail, SmtpConfig, EmailTemplate } from '../types';

async function gasGet<T>(action: string): Promise<T | null> {
  try {
    const url = `${DEPLOYMENT_URL}?action=${action}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.success) return json.data as T;
    console.warn(`GAS ${action} error:`, json.error);
    return null;
  } catch (err) {
    console.warn(`GAS ${action} unreachable:`, err);
    return null;
  }
}

async function gasPost<T>(action: string, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(DEPLOYMENT_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    });
    if (res.ok) return true as T;
    const text = await res.text().catch(() => '');
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.warn(`GAS POST ${action}:`, err);
    return null;
  }
}

export async function gasLogin(username: string, password: string): Promise<{username: string; role: string; nama: string} | null> {
  return gasGet<{username: string; role: string; nama: string}>(`login&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`);
}

export async function fetchFindings(): Promise<AuditFinding[]> {
  const data = await gasGet<AuditFinding[]>('getFindings');
  // ponytail: deployment GAS lama tak mengirim list field ini — normalisasi di boundary
  return (data ?? []).map(f => ({
    ...f,
    pegawaiList: f.pegawaiList ?? [],
    buktiList: f.buktiList ?? [],
    logEmailList: f.logEmailList ?? []
  }));
}

export async function fetchOpds(): Promise<OPD[]> {
  return (await gasGet<OPD[]>('getOpds')) ?? [];
}

export async function fetchDailyLogs(): Promise<LogVerifikasiHarian[]> {
  return (await gasGet<LogVerifikasiHarian[]>('getDailyLogs')) ?? [];
}

export async function fetchEmailLogs(): Promise<LogEmail[]> {
  return (await gasGet<LogEmail[]>('getEmailLogs')) ?? [];
}

export async function fetchSmtpConfig(): Promise<SmtpConfig | null> {
  return gasGet<SmtpConfig>('getSmtpConfig');
}

export async function fetchEmailTemplate(): Promise<EmailTemplate | null> {
  return gasGet<EmailTemplate>('getEmailTemplate');
}

export async function updateEmailTemplate(template: EmailTemplate): Promise<boolean> {
  return (await gasPost<{success: boolean}>('updateEmailTemplate', { template }))?.success ?? false;
}

export async function sendTestEmail(to: string): Promise<boolean> {
  return (await gasPost<{success: boolean}>('sendTestEmail', { to }))?.success ?? false;
}

export async function syncUpdateSmtpConfig(config: SmtpConfig): Promise<boolean> {
  return (await gasPost<{success: boolean}>('updateSmtpConfig', { config }))?.success ?? false;
}

export async function triggerSendReminders(): Promise<boolean> {
  return (await gasPost<{success: boolean}>('sendReminders', {}))?.success ?? false;
}

export async function sendReminderToOpd(opdKode: string): Promise<boolean> {
  return (await gasPost<{success: boolean}>('sendReminderToOpd', { opdKode }))?.success ?? false;
}

export async function syncAddFinding(finding: AuditFinding): Promise<boolean> {
  return (await gasPost<{success: boolean}>('addFinding', { finding }))?.success ?? false;
}

export async function syncAddMultipleFindings(findings: AuditFinding[]): Promise<boolean> {
  return (await gasPost<{success: boolean}>('addMultipleFindings', { findings }))?.success ?? false;
}

export async function syncAddOpd(opd: OPD): Promise<boolean> {
  return (await gasPost<{success: boolean}>('addOpd', { opd }))?.success ?? false;
}
