import { useState } from 'react';
import { useAuth } from './AuthContext';
import { ColorPost } from './types';
import { rgbToHex, timeAgo } from './colorUtils';
import { toggleLike, deletePost } from './firestore';
import CommentList from './CommentList';
import { Heart, Trash2 } from 'lucide-react';

interface Props {
  post: ColorPost;
}

export default function FeedCard({ post }: Props) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);

  const liked = user ? post.likedBy.includes(user.uid) : false;
  const isOwner = user?.uid === post.uid;

  const handleLike = async () => {
    if (!user) {
      alert('좋아요는 로그인한 사용자만 누를 수 있습니다.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await toggleLike(post.id, user.uid, liked);
    } catch (err) {
      console.error('좋아요 실패:', err);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('이 컬러 매치를 삭제할까요?')) return;
    try {
      await deletePost(post.id);
    } catch (err) {
      console.error('삭제 실패:', err);
      alert('삭제에 실패했습니다.');
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2.5">
          {post.authorPhotoURL ? (
            <img
              src={post.authorPhotoURL}
              alt={post.authorName}
              className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600">
              {post.authorName.charAt(0)}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {post.authorName}
            </p>
            <p className="text-xs text-slate-400">{timeAgo(post.createdAt)}</p>
          </div>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
            aria-label="게시물 삭제"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* 컬러 비주얼 */}
      <div className="mt-3 px-4">
        <div className="flex h-40 w-full overflow-hidden rounded-xl shadow-inner ring-1 ring-slate-100">
          {post.colors.map((c, i) => (
            <div
              key={i}
              style={{
                backgroundColor: `rgb(${c.rgb})`,
                width: `${c.percent}%`,
              }}
            />
          ))}
        </div>
        {/* 색 정보 */}
        <div className="mt-2.5 flex flex-wrap gap-2">
          {post.colors.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 rounded-full bg-slate-50 py-1 pl-1.5 pr-3 ring-1 ring-slate-100"
            >
              <span
                className="h-4 w-4 rounded-full ring-1 ring-slate-200"
                style={{ backgroundColor: `rgb(${c.rgb})` }}
              />
              <span className="font-mono text-xs font-medium text-slate-600">
                {rgbToHex(c.rgb)}
              </span>
              <span className="text-xs text-slate-400">{c.percent}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* 액션 */}
      <div className="mt-3 flex items-center gap-4 px-4 pb-1">
        <button
          onClick={handleLike}
          disabled={busy}
          className={`flex items-center gap-1.5 text-sm font-medium transition disabled:opacity-50 ${
            liked
              ? 'text-rose-500'
              : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart
            size={20}
            className={liked ? 'fill-rose-500 stroke-rose-500' : ''}
          />
          {post.likeCount}
        </button>
      </div>

      {/* 댓글 */}
      <div className="px-4 pb-4">
        <CommentList postId={post.id} />
      </div>
    </article>
  );
}
