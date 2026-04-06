import { VerifyForm } from './verify-form';

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  if (!email) {
    return (
      <div className="min-h-[100dvh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <p className="text-gray-500">No email provided for verification.</p>
        </div>
      </div>
    );
  }

  return <VerifyForm email={email} />;
}
