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
    // 확장자 알아내기
    const fileExtension = avatarImageFile.name.split('.').pop() || 'webp';
    // 업로드될 이름이 중복되면 안되므로
    const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;
    // 파일이 업로드 될 경로생성
    const filePath = `${userId}/avatar/${fileName}`;
    // 실제 파일 업로드
    newAvatarUrl = await uploadImage({ file: avatarImageFile, filePath });
  }

  // 3. 프로필 테이블 작업
  const { data, error } = await supabase
    .from('profiles')
    .update({ nickname, bio, avatar_url: newAvatarUrl })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
