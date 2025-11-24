'use client';

import { useEffect } from 'react';
import { TriangleAlertIcon } from 'lucide-react';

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
    <div className='flex h-screen w-full flex-col items-center justify-center gap-4'>
      <div className='flex flex-col items-center gap-2 text-muted-foreground'>
        <TriangleAlertIcon className='h-10 w-10' />
        <h2 className='text-lg font-semibold'>문제가 발생했습니다</h2>
        <p className='text-sm'>잠시 후 다시 시도해주세요.</p>
      </div>
      <button
        onClick={() => reset()}
        className='rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90'
      >
        다시 시도하기
      </button>
    </div>
  );
}
