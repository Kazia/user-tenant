'use client';

import { useActionState, useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Disc3, Loader2, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { verifyEmailOTP, requestVerificationOTP } from '../actions';
import { ActionState } from '@/lib/auth/middleware';

const COOLDOWN_SECONDS = 60;

function VerifyEmailForm({ email }: { email: string }) {
  const [verifyState, verifyAction, verifyPending] = useActionState<ActionState, FormData>(
    verifyEmailOTP,
    { error: '' }
  );
  const [resendState, resendAction, resendPending] = useActionState<ActionState, FormData>(
    requestVerificationOTP,
    { error: '' }
  );

  const [cooldown, setCooldown] = useState(COOLDOWN_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Start cooldown timer on mount
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Reset cooldown after successful resend
  useEffect(() => {
    if (resendState?.success) {
      setCooldown(COOLDOWN_SECONDS);
      setCanResend(false);
      intervalRef.current = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [resendState?.success]);

  const error = verifyState?.error || resendState?.error;
  const success = resendState?.success;

  return (
    <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="relative">
            <Disc3 className="h-12 w-12 text-primary" />
            <ShieldCheck className="h-5 w-5 text-orange-600 absolute -bottom-0.5 -right-0.5" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Verify your email
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          We sent a 6-digit verification code to{' '}
          <strong className="text-gray-700">{email}</strong>.
          <br />
          Enter it below to confirm your account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        {/* Verification code form */}
        <form className="space-y-6" action={verifyAction}>
          <input type="hidden" name="email" value={email} />
          <div>
            <div className="flex justify-center">
              <Input
                id="otp-code"
                name="code"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                autoComplete="one-time-code"
                className="text-center text-2xl tracking-[0.5em] font-mono appearance-none rounded-xl relative block w-full px-3 py-4 border border-gray-300 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500 focus:z-10"
                placeholder="000000"
              />
            </div>
          </div>

          {error && (
            <div className={`text-sm text-center rounded-lg px-3 py-2 ${
              error.includes('locked') || error.includes('contact support')
                ? 'text-amber-700 bg-amber-50 border border-amber-200'
                : error.includes('expired') || error.includes('new code')
                  ? 'text-orange-600 bg-orange-50 border border-orange-200'
                  : 'text-red-500 bg-red-50'
            }`}>
              {error}
            </div>
          )}

          {success && (
            <div className="text-green-600 text-sm text-center bg-green-50 rounded-lg px-3 py-2 border border-green-200">
              {success}
            </div>
          )}

          <div className="flex items-center justify-center text-xs text-gray-400">
            <Mail className="h-3.5 w-3.5 mr-1.5" />
            Code expires in 15 minutes
          </div>

          <div>
            <Button
              type="submit"
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              disabled={verifyPending}
            >
              {verifyPending ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Verifying...
                </>
              ) : (
                'Verify Email'
              )}
            </Button>
          </div>
        </form>

        {/* Resend code section */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">
                Didn&apos;t receive the code?
              </span>
            </div>
          </div>

          <div className="mt-4">
            <form action={resendAction}>
              <input type="hidden" name="email" value={email} />
              <Button
                type="submit"
                variant="outline"
                className="w-full flex justify-center items-center py-2 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!canResend || resendPending}
              >
                {resendPending ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    Sending...
                  </>
                ) : canResend ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Resend code
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Resend in {cooldown}s
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email');

  if (!email) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <p className="text-gray-500">No email provided for verification.</p>
        </div>
      </div>
    );
  }

  return <VerifyEmailForm email={email} />;
}
