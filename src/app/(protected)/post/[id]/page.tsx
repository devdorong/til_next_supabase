import CommentEditor from '@/components/comment/commentEditor';
import CommentList from '@/components/comment/CommentList';
import PostItem from '@/components/post/PostItem';
import { redirect } from 'next/navigation';

interface PostDetailPageProps {
  params: {
    id: string;
  };
}

async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params;
  if (!id || id.trim() === '') {
    redirect('/');
  }

  return (
    <div className='flex flex-col gap-5'>
      <PostItem postId={Number(id)} type='DETAIL' />
      <CommentEditor />
      <CommentList />
    </div>
  );
}

export default PostDetailPage;
