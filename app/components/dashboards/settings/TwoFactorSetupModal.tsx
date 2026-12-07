"use client";

import { useState, useEffect } from "react";
import { useSite } from "@/app/components/layout/SiteShell";
import { QRCodeSVG } from "qrcode.react"; // <-- Importamos la librería segura
import { API_ROUTES } from "@/app/lib/endpoints";
import { api } from "@/app/lib/apiFetch";
import { apiErrorMessage } from "@/app/lib/apiErrors";

interface TwoFactorSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TwoFactorSetupModal({ isOpen, onClose, onSuccess }: TwoFactorSetupModalProps) {
  const { t } = useSite();
  const m = t.forms.twoFactorSetup;

  const [step, setStep] = useState<"LOADING" | "SETUP" | "RECOVERY">("LOADING");
  const [otpAuthUrl, setOtpAuthUrl] = useState("");
  const [secretStr, setSecretStr] = useState("");
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep("LOADING");
      setCode("");
      setError(null);
      fetchSetupData();
    }
  }, [isOpen]);

  const fetchSetupData = async () => {
    try {
      // Guardamos la URL para el componente QRCodeSVG (generación 100% local y segura)
      const data = await api<{ otpAuthUrl: string; secret: string }>(API_ROUTES.auth.twoFaSetup, { method: "POST" });
      setOtpAuthUrl(data.otpAuthUrl);
      setSecretStr(data.secret);
      setStep("SETUP");
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err, { generic: m.errorStart }));
    }
  };

  const handleVerify = async () => {
    if (code.length < 6) return;
    setIsVerifying(true);
    setError(null);

    try {
      const data = await api<{ recoveryCodes: string[] }>(API_ROUTES.auth.twoFaVerify, {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setRecoveryCodes(data.recoveryCodes);
      setStep("RECOVERY");
    } catch (err) {
      setError(apiErrorMessage(t.apiErrors, err, { INVALID_2FA_CODE: m.errorCode, INVALID_CREDENTIALS: m.errorCode, VALIDATION_ERROR: m.errorCode, generic: m.errorCode }));
    } finally {
      setIsVerifying(false);
    }
  };

  const downloadCodes = () => {
    const text = `PayMyLoan.ai - ${m.fileTitle}\n\n` +
                 recoveryCodes.join("\n") +
                 `\n\n${m.fileNote}`;
    
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "paymyloan-2fa-recovery-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleComplete = () => {
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
        <h3 className="mb-2 text-lg font-bold text-ink">
          {m.title}
        </h3>

        {error && (
          <div role="alert" className="mb-4 rounded-md bg-crit-soft p-3 text-sm text-crit border border-crit/20">
            {error}
          </div>
        )}

        {step === "LOADING" && (
          <div className="py-8 text-center text-sm text-ink-3">
            {m.loading}
          </div>
        )}

        {step === "SETUP" && (
          <div className="animate-in fade-in">
            <p className="mb-4 text-sm text-ink-2">
              {m.scan}
            </p>
            
            <div className="mb-4 flex justify-center rounded-lg border border-rule bg-surface-2 p-4">
              {otpAuthUrl ? (
                <QRCodeSVG value={otpAuthUrl} size={200} level="M" includeMargin={false} />
              ) : (
                <div className="h-[200px] w-[200px] bg-surface-2 animate-pulse rounded-md border border-rule"></div>
              )}
            </div>

            <div className="mb-4 text-center">
              <span className="text-xs text-ink-3">{m.cantScan}</span>
              <div className="mt-1 font-mono text-sm font-bold tracking-widest text-ink">{secretStr}</div>
            </div>

            <p className="mb-2 text-sm text-ink-2">
              {m.enterCode}
            </p>
            <input 
              type="text" 
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="mb-4 w-full rounded-md border border-rule bg-surface px-3 py-3 text-center font-mono text-lg tracking-widest text-ink outline-none focus:border-accent"
            />

            <div className="flex justify-end gap-2">
              <button onClick={onClose} className="rounded-md border border-rule bg-surface px-4 py-2 text-sm font-semibold text-ink-2 hover:bg-surface-2 transition-colors">
                {m.cancel}
              </button>
              <button 
                onClick={handleVerify}
                disabled={code.length < 6 || isVerifying}
                className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-accent-ink hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {isVerifying ? m.verifying : m.verify}
              </button>
            </div>
          </div>
        )}

        {step === "RECOVERY" && (
          <div className="animate-in fade-in">
            <div className="mb-4 flex items-center gap-2 text-success">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success-soft">✓</div>
              <span className="font-bold">{m.enabled}</span>
            </div>
            
            <p className="mb-4 text-sm text-ink-2">
              {m.recoveryHelp}
            </p>

            <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg bg-surface-2 border border-rule p-4 font-mono text-sm">
              {recoveryCodes.map((rc, idx) => (
                <div key={idx} className="text-ink">{rc}</div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <button 
                onClick={downloadCodes}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-rule bg-surface px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface-2"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                {m.download}
              </button>
              <button 
                onClick={handleComplete}
                className="w-full rounded-md bg-accent px-4 py-2 text-sm font-bold text-accent-ink transition-opacity hover:opacity-90"
              >
                {m.savedCodes}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}