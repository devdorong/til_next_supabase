# 회원가입 시 예외처리

- 회원가입을 하면 Supabase 에서 자동로그인을 시킴(세션을 생성함)
- `회원가입 성공`시 무조건 `로그아웃` 후 로그인으로 이동

## 1. `/src/apis/auth.ts` 업데이트

```ts
// supabase 백엔드에 사용자 이메일 회원가입
export async function signUpWithEmail({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  // 웹브라우저를 이용해서 이메일 회원가입
  const { data, error } = await supabase.auth.signUp({ email, password });
  // 이 부분이 에러 정보를 뿌림
  if (error) throw error;

  // 강제로 로그아웃 시키기
  await signOut();

  return data;
}
```

## 2. `/src/hooks/auth/useSignUp.ts`

- `onMutate`, `onSuccess`, `onError`, `onSettled` 콜백을 모두 전달해 `화면 단에서 후처리(토스트, 라우팅 등)를 제어`할 수 있게 확장.

```ts
import { signUpWithEmail } from '@/apis/auth';
import { UseMutationCallback } from '@/types/types';
import { useMutation } from '@tanstack/react-query';

export function useSignUp(callback?: UseMutationCallback) {
  return useMutation({
    mutationFn: signUpWithEmail,
    onMutate: () => {
      if (callback?.onMutate) callback.onMutate();
    },
    onSuccess: () => {
      if (callback?.onSuccess) callback.onSuccess();
    },
    onError: error => {
      console.error(error.message);
      if (callback?.onError) callback.onError(error);
    },
    onSettled: () => {
      if (callback?.onSettled) callback.onSettled();
    },
  });
}
```

## 3. `./src/app/(default)/signup/page.sx`

```tsx
'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSignUp } from '@/hooks/auth/useSignUp';
import { getErrorMessage } from '@/lib/error';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';

function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const router = useRouter();
  // Mutation Hook 활용하기
  // 1. 이메일 mutation 훅
  const { mutate, isPending } = useSignUp({
    onSuccess: () => {
      toast.success('회원가입이 완료되었습니다. 로그인 페이지로 이동합니다.', {
        position: 'top-center',
      });
      router.replace('/signin');
    },
    onError: error => {
      setPassword('');
      // Sonner 로 띄우기
      // 한글 메시지로 교체
      const message = getErrorMessage(error);
      toast.error(message, { position: 'top-center' });
    },
  });

  // 회원가입 버튼 클릭처리
  const handleSignUpClick = () => {
    if (!email.trim()) return;
    if (!password.trim()) return;

    // supabase 회원가입
    mutate({ email, password });
  };

  return (
    <div className='flex flex-col gap-8'>
      <div className='text-xl font-bold'>회원가입</div>
      <div className='flex flex-col gap-2'>
        <Input
          value={email}
          disabled={isPending}
          onChange={e => setEmail(e.target.value)}
          type='email'
          placeholder='example@example.com'
        />
        <Input
          value={password}
          disabled={isPending}
          onChange={e => setPassword(e.target.value)}
          type='password'
          placeholder='password'
        />
      </div>
      <div>
        <Button
          disabled={isPending}
          className='w-full'
          onClick={handleSignUpClick}
        >
          {isPending ? '회원등록중...' : '회원가입'}
        </Button>
      </div>
      <div className='flex justify-end'>
        <Link
          href={'/signin'}
          className='text-muted-foreground hover:underline '
        >
          이미 계정이 있다면? 로그인
        </Link>
      </div>
    </div>
  );
}

export default SignUp;
```
