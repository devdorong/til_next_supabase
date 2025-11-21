'use client';
import useDeleteComment from '@/hooks/mutations/comment/useDeleteComment';
import { formatTimeAgo } from '@/lib/time';
import { useOpenAlertModal } from '@/stores/alertModalStore';
import { useSession } from '@/stores/session';
import { NestedComment } from '@/types/types';
import { CornerDownRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import CommentEditor from './CommentEditor';
import defaultAvatar from '/public/assets/icons/default-avatar.jpg';

export default function CommentItem(comment: NestedComment) {
  const session = useSession();

  // 삭제 mutation 활용하기
  const { mutate: deleteComment, isPending: isDeleteCommentPending } =
    useDeleteComment({
      onSuccess: () => {
        toast.success('댓글 삭제에 성공했습니다.', { position: 'top-center' });
      },
      onError: error => {
        toast.error('댓글 삭제에 실패했습니다.', { position: 'top-center' });
      },
    });

  const openAlertModal = useOpenAlertModal();

  const [iseEditing, setIsEditing] = useState(false);

  // 대댓글 상태관리
  const [isReplying, setIsReplying] = useState(false);
  const toggleReply = () => {
    setIsReplying(prev => !prev);
  };

  const toggleEditing = () => {
    setIsEditing(prev => !prev);
  };
  const handleDeleteComment = () => {
    openAlertModal({
      title: '댓글 삭제',
      description: `삭제된 댓글은 복구가 불가능합니다. 정말 삭제하시겠습니까?`,
      onPositive: () => deleteComment(comment.id),
      onNegative: () => {
        console.log('취소');
      },
    });
  };

  const isMine = session?.user.id === comment.author.id;

  // UI / UX 적용 : 일반적 댓글인지, 대댓글인지를 정의함
  const isRootComment = comment.parentComment === undefined;

  // 대댓글의 해시태그 출력
  const isOverTowLevels = comment.parent_comment_id !== comment.root_comment_id;

  return (
    <div
      className={`flex flex-col gap-8 pb-5 ${isRootComment ? 'border-b' : 'ml-6'}`}
    >
      <div className='flex items-start gap-4'>
        <Link href={'#'}>
          <div className='flex h-full flex-col'>
            <Image
              className='h-10 w-10 rounded-full object-cover'
              src={comment.author.avatar_url || defaultAvatar}
              width={40}
              height={40}
              alt={comment.author.nickname || '회원 이미지'}
            />
          </div>
        </Link>
        <div className='flex w-full flex-col gap-2'>
          <div className='font-bold'>{comment.author.nickname}</div>

          {iseEditing ? (
            <>
              <CommentEditor
                type='EDIT'
                commentId={comment.id}
                initialContent={comment.content}
                onClose={toggleEditing}
              />
            </>
          ) : (
            <div className='flex gap-2'>
              {isOverTowLevels && (
                <span className='font-bold text-blue-500'>
                  @{comment.parentComment?.author.nickname}
                </span>
              )}
              <div>{comment.content}</div>
            </div>
          )}

          <div className='text-muted-foreground flex justify-between text-sm'>
            <div className='flex items-center gap-2'>
              {/* 대댓글 버튼 수정 */}
              <div
                onClick={toggleReply}
                className='cursor-pointer hover:underline'
              >
                댓글
              </div>
              <div className='bg-border h-[13px] w-0.5'></div>
              <div>{formatTimeAgo(comment.created_at)}</div>
            </div>
            <div className='flex items-center gap-2'>
              {isMine && (
                <>
                  <div
                    className='cursor-pointer hover:underline'
                    onClick={toggleEditing}
                  >
                    수정
                  </div>
                  <div className='bg-border h-[13px] w-0.5'></div>
                  <div
                    onClick={handleDeleteComment}
                    className='cursor-pointer hover:underline'
                  >
                    {isDeleteCommentPending ? '삭제중...' : '삭제'}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {isReplying && (
        <div className='felx flex-col gap-2'>
          <CommentEditor
            type='REPLY'
            postId={comment.post_id}
            parentCommentId={comment.id}
            rootCommentId={comment.root_comment_id || comment.id}
            onClose={toggleReply}
          />
        </div>
      )}

      {/* children 댓글 목록 출력 */}
      {comment.children.map(comment => (
        <div key={comment.id} className='flex items-start'>
          <div>
            <CornerDownRight />
          </div>
          <div className='flex-1'>
            <CommentItem key={comment.id} {...comment} />
          </div>
        </div>
      ))}
    </div>
  );
}
