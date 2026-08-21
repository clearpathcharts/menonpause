'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#020005] text-white p-4 text-center">
      <h2 className="text-2xl font-bold text-[#ff007f] mb-4">Something went wrong!</h2>
      <p className="text-gray-400 mb-6 max-w-md">
        We encountered an error while loading the community. This might be due to a connection issue or a temporary glitch.
      </p>
      <button
        onClick={() => reset()}
        className="px-6 py-2 bg-gradient-to-r from-[#4f46e5] to-[#ff007f] rounded-lg font-bold hover:scale-105 transition-transform"
      >
        Try again
      </button>
      {process.env.NODE_ENV === 'development' && (
        <pre className="mt-8 p-4 bg-[#111] border border-[#333] rounded text-left text-xs overflow-auto max-w-full">
          {error.message}
        </pre>
      )}
    </div>
  );
}
