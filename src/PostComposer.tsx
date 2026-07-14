import { useState } from 'react';
import { useAuth } from './AuthContext';
import { createPost } from './firestore';
import { ColorStop } from './types';
import { totalPercent } from './colorUtils';
import ColorComposer from './ColorComposer';
import { Send, X } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export default function PostComposer({ onClose }: Props) {
  const { user } = useAuth();
  const [stops, setStops] = useState<ColorStop[]>([
    { rgb: '135,206,235', percent: 60 },
    { rgb: '255,191,0', percent: 40 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const sum = totalPercent(stops);
  const valid = sum === 100 && stops.length >= 2;

  const handleSubmit = async () => {
    if (!user || !valid) return;
    setSubmitting(true);
    try {
      await createPost({
        uid: user.uid,
        authorName: user.displayName ?? '익명',
        authorPhotoURL: user.photoURL,
        colors: stops,
      });
      onClose();
    } catch (err) {
      console.error('게시 실패:', err);
      alert('게시에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">새 컬러 매치</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="닫기"
          >
            <X size={20} />
          </button>
        </div>

        <ColorComposer stops={stops} onChange={setStops} />

        <div className="mt-4 flex items-center justify-between">
          <span
            className={`text-sm font-medium ${
              sum === 100 ? 'text-emerald-600' : 'text-rose-500'
            }`}
          >
            비율 합계 {sum}%
            {sum !== 100 && ' · 100%로 맞춰주세요'}
          </span>
          <button
            onClick={handleSubmit}
            disabled={!valid || submitting}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={16} />
            {submitting ? '게시 중…' : '게시하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
