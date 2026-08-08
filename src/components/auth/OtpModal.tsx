import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock, KeyRound, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OtpModalProps {
  isOpen: boolean;
  email: string;
  systemOtpHint?: string | null;
  loading?: boolean;
  onVerify: (code: string) => Promise<void> | void;
  onResend: () => Promise<void> | void;
  onClose: () => void;
}

export function OtpModal({
  isOpen,
  email,
  systemOtpHint,
  loading = false,
  onVerify,
  onResend,
  onClose,
}: OtpModalProps) {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [countdown, setCountdown] = useState(60);
  const [resending, setResending] = useState(false);

  // Focus slot 0 on open
  useEffect(() => {
    if (isOpen) {
      setDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Countdown timer logic
  useEffect(() => {
    if (!isOpen || countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, countdown]);

  if (!isOpen) return null;

  const currentCode = digits.join("");

  const handleDigitChange = (index: number, value: string) => {
    // Only accept numeric inputs
    const cleanValue = value.replace(/\D/g, "");
    if (!cleanValue) {
      const newDigits = [...digits];
      newDigits[index] = "";
      setDigits(newDigits);
      return;
    }

    // Handle single digit input
    const char = cleanValue.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    // Auto-focus next input slot if available
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify if all 6 digits are complete
    const updatedCode = newDigits.join("");
    if (updatedCode.length === 6 && !loading) {
      void onVerify(updatedCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        // Move back to previous slot and clear it
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newDigits = [...digits];
        newDigits[index] = "";
        setDigits(newDigits);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData?.getData?.("text")?.replace(/\D/g, "")?.slice(0, 6) || "";
    if (!pastedData) return;

    const newDigits = ["", "", "", "", "", ""];
    for (let i = 0; i < pastedData.length; i++) {
      newDigits[i] = pastedData[i];
    }
    setDigits(newDigits);

    // Focus last pasted digit slot or 5
    const nextFocusIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();

    if (pastedData.length === 6 && !loading) {
      void onVerify(pastedData);
    }
  };

  const handleResendClick = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    try {
      await onResend();
      setCountdown(60);
      setDigits(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setResending(false);
    }
  };

  const fillSystemOtp = () => {
    if (!systemOtpHint) return;
    const clean = systemOtpHint.replace(/\D/g, "").slice(0, 6);
    if (clean.length === 6) {
      const newDigits = clean.split("");
      setDigits(newDigits);
      inputRefs.current[5]?.focus();
      void onVerify(clean);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-6 md:p-8 shadow-2xl book-shadow"
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="font-book text-2xl font-bold tracking-tight text-foreground">
            Enter Verification Code
          </h2>
          <p className="mt-2 font-body text-xs leading-relaxed text-muted-foreground">
            A six-digit passcode was issued for{" "}
            <span className="font-semibold text-foreground">{email}</span>. Please enter it below.
          </p>
        </div>

        {systemOtpHint && (
          <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/10 p-3.5 text-left font-body text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" /> System Preselected OTP
              </span>
              <span className="font-mono text-base font-bold tracking-widest text-primary">
                {systemOtpHint}
              </span>
            </div>
            <button
              type="button"
              onClick={fillSystemOtp}
              className="mt-2 font-bold text-xs uppercase tracking-wider text-primary hover:underline"
            >
              Auto-fill & verify system OTP →
            </button>
          </div>
        )}

        <div className="mt-6" onPaste={handlePaste}>
          <div className="flex justify-between gap-2 sm:gap-3">
            {digits.map((digit, index) => (
              <input
                key={`slot-${index}`}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="h-14 w-full rounded-2xl border border-border bg-background text-center font-mono text-2xl font-bold text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label={`Digit ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Button
            onClick={() => onVerify(currentCode)}
            disabled={loading || currentCode.length !== 6}
            className="h-12 w-full rounded-full font-body text-xs uppercase tracking-[0.2em] font-bold"
          >
            {loading ? "Verifying…" : "Verify & Open Library"}
          </Button>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleResendClick}
              disabled={countdown > 0 || resending || loading}
              className={`flex items-center gap-1.5 font-body text-xs transition-colors ${
                countdown > 0
                  ? "text-muted-foreground cursor-not-allowed"
                  : "text-primary hover:underline font-semibold"
              }`}
            >
              {resending ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
              {countdown > 0 ? `Resend code in ${countdown}s` : "Resend new code"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="font-body text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Use another email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
