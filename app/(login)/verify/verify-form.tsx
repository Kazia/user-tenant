'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Disc3, Loader2, MailIcon } from 'lucide-react';
import { verifyEmailOTP, requestVerificationOTP } from '../actions';
import { ActionState } from '@/lib/auth/middleware';

export function VerifyForm({ email }: { email: string }) {
  const [verifyState, verifyAction, verifyPending] = useActionState<
    ActionState,
    FormData
  >(verifyEmailOTP, { error: '' });

  const [resendState, resendAction, resendPending] = useActionState<
    ActionState,
    FormData
  >(requestVerificationOTP, { error: '' });

  return (
    <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Disc3 className="h-12 w-12 text-primary" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Vérifiez votre e-mail
        </h2>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500">
          <MailIcon className="h-4 w-4" />
          <span>
            Nous avons envoyé un code à 6 chiffres à{' '}
            <strong className="text-gray-700">{email}</strong>
          </span>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <form className="space-y-6" action={verifyAction}>
          <input type="hidden" name="email" value={email} />
          <div>
            <Label
              htmlFor="code"
              className="block text-sm font-medium text-gray-700"
            >
              Code de vérification
            </Label>
            <div className="mt-1">
              <Input
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
                maxLength={6}
                minLength={6}
                className="appearance-none rounded-full relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 text-center text-lg tracking-widest focus:outline-none focus:ring-orange-500 focus:border-orange-500 focus:z-10"
                placeholder="000000"
              />
            </div>
          </div>

          {verifyState?.error && (
            <div className="text-red-500 text-sm">{verifyState.error}</div>
          )}

          <div>
            <Button
              type="submit"
              className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              disabled={verifyPending}
            >
              {verifyPending ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Vérification...
                </>
              ) : (
                "Vérifier l'e-mail"
              )}
            </Button>
          </div>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">
                Vous n'avez pas reçu le code ?
              </span>
            </div>
          </div>

          <div className="mt-6">
            <form action={resendAction}>
              <input type="hidden" name="email" value={email} />
              <Button
                type="submit"
                variant="outline"
                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                disabled={resendPending}
              >
                {resendPending ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    Envoi...
                  </>
                ) : (
                  'Renvoyer le code'
                )}
              </Button>
            </form>

            {resendState?.success && (
              <p className="mt-2 text-sm text-green-600 text-center">
                {resendState.success}
              </p>
            )}
            {resendState?.error && (
              <p className="mt-2 text-sm text-red-500 text-center">
                {resendState.error}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
