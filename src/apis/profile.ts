// 1. 회원정보 읽기
// 회원의 ID 를 전달받아서 정보데이터 반환함.
// 비동기 작업이므로 async 적용

import supabase from '@/lib/supabase/client';
import { getRandomNickName } from '@/lib/utils';
import { ProfileEntity, UpdateProfileEntity } from '@/types/types';
import { deleteImagesInPath, uploadImage } from './image';

export async function fetchProfile(userId: string): Promise<ProfileEntity> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

// 2. 사용자 정보 생성하기
export async function createProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      nickname: getRandomNickName(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

interface updateProfileProps {
  userId: string;
  nickname: string;
  bio?: string;
  avatarImageFile?: File;
}

// 3. 사용자 정보 업데이트 하기
export async function updateProfile({
  nickname,
  userId,
  avatarImageFile,
  bio,
}: updateProfileProps) {
  // 1. 기존 아바타 이미지 삭제
  if (avatarImageFile) {
    await deleteImagesInPath(`${userId}/avatar`);
  }

  // 업로드된 url 을 보관할 변수
  let newAvatarUrl: string | null = null;

  // 2. 새로운 아바타 이미지 업로드
  if (avatarImageFile) {
    const fileExtension = avatarImageFile.name.split('.').pop() || 'webp';
    const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;
    const filePath = `${userId}/avatar/${fileName}`;
    newAvatarUrl = await uploadImage({ file: avatarImageFile, filePath });
  }

  // 3. 프로필 테이블 작업
  // 2025-11-22: 텍스트 필드만 바뀔 때는 기존 avatar_url을 그대로 두기 위한 payload 구성.
  const payload: {
    nickname: string;
    bio?: string;
    avatar_url?: string | null;
  } = { nickname, bio };

  if (avatarImageFile) {
    // 2025-11-22: 이미지가 새로 업로드된 경우에만 avatar_url을 덮어쓴다.
    payload.avatar_url = newAvatarUrl;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
