import { useTogglePostLike } from '@/hooks/mutations/post/useToggleLike';
import { useSession } from '@/stores/session';
import { HeartIcon } from 'lucide-react';

interface LikeButtonProps {
  id: number;
  likeCount: number;
  isLiked: boolean;
}

const LikeButton = ({ id, likeCount, isLiked }: LikeButtonProps) => {
  const { mutate: togglePostLike } = useTogglePostLike();
  const session = useSession();

  const handleLikeToggle = () => {
    togglePostLike({ postId: id, userId: session!.user.id });
  };
  return (
    <div
      onClick={handleLikeToggle}
      className='hover:bg-muted flex cursor-pointer items-center gap-2 rounded-xl border p-2 px-4 text-sm'
    >
      <HeartIcon className={`h-4 w-4 ${isLiked ? 'fill-red-500 stroke-red-500' : ''}`} />
      <span>{likeCount}</span>
    </div>
  );
};

export default LikeButton;
