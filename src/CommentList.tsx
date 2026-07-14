import { useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { subscribeComments, addComment, deleteComment } from './firestore';
import { ColorComment } from './types';
import { timeAgo } from './colorUtils';
import { Trash2, MessageCircle, Send } from 'lucide-react';

interface Props {
  postId: string;
}

export default function CommentList({ postId }: Props) {
  const { user } = useAuth();
  const [comments, setComments] = useState<ColorComment[]>([]);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const unsub = subscribeComments(postId, setComments);
    return () => unsub();
  }, [postId]);

  const handleSubmit = async () => {
    if (!user || !text.trim()) return;
    setSubmitting(true);
    try {
      await addComment({
        postId,
        uid: user.uid,
        authorName: user.displayName ?? '익명',
        authorPhotoURL: user.photoURL,
        text: text.trim(),
      });
      setText('');
      setOpen(true);
    } catch (err) {
      console.error('댓글 등록 실패:', err);
      alert('댓글 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm('댓글을 삭제할까요?')) return;
    try {
      await deleteComment(postId, commentId);
    } catch (err) {
      console.error('댓글 삭제 실패:', err);
    }
  };

  return (
    <div className="border-t border-slate-100 pt-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
      >
        <MessageCircle size={15} />
        댓글 {comments.length}개
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <div
            className="max-h-52 space-y-2.5 overflow-y-auto pr-1"
          >
            {comments.length === 0 && (
              <p className="py-2 text-center text-sm text-slate-400">
                아직 댓글이 없습니다.
              </p>
            )}
            {comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5">
                {c.authorPhotoURL ? (
                  <img
                    src={c.authorPhotoURL}
                    alt={c.authorName}
                    className="mt-0.5 h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600"
                  >
                    {c.authorName.charAt(0)}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">
                      {c.authorName}
                    </span>
                    <span className="text-xs text-slate-400">
                      {timeAgo(c.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{c.text}</p>
                </div>
                {user && user.uid === c.uid && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="rounded-lg p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                    aria-label="댓글 삭제"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !submitting) handleSubmit();
                }}
                placeholder="댓글을 입력하세요…"
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
              />
              <button
                onClick={handleSubmit}
                disabled={!text.trim() || submitting}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700 disabled:opacity-30"
                aria-label="댓글 등록"
              >
                <Send size={16} />
              </button>
            </div>
          ) : (
            <p className="text-center text-xs text-slate-400">
              댓글 작성은 로그인한 사용자만 가능합니다.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
