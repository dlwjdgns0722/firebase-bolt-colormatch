import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { subscribePosts } from './firestore';
import { ColorPost } from './types';
import FeedCard from './FeedCard';
import PostComposer from './PostComposer';
import { Palette, LogIn, LogOut, Plus, Sparkles } from 'lucide-react';

function Header() {
  const { user, signInWithGoogle, signOutUser } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Palette size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold leading-none text-slate-900">
              컬러 매치
            </h1>
            <p className="text-[11px] text-slate-400">Color Match Community</p>
          </div>
        </div>

        {user ? (
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2">
              <img
                src={user.photoURL ?? ''}
                alt={user.displayName ?? 'profile'}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
              />
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                {user.displayName}
              </span>
            </div>
            <button
              onClick={signOutUser}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        ) : (
          <button
            onClick={signInWithGoogle}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <LogIn size={15} />
            Google 로그인
          </button>
        )}
      </div>
    </header>
  );
}

function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ColorPost[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribePosts(setPosts);
    return () => unsub();
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      {/* 작성 버튼 */}
      <div className="mb-5">
        {user ? (
          <button
            onClick={() => setComposerOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 py-3.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.99]"
          >
            <Plus size={18} />
            새 컬러 매치 만들기
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3.5 text-sm text-slate-500">
            <Sparkles size={18} className="shrink-0 text-slate-400" />
            <span>
              컬러 매치를 작성하려면 <strong className="text-slate-700">Google 로그인</strong>이 필요합니다. 피드는 누구나 볼 수 있어요.
            </span>
          </div>
        )}
      </div>

      {/* 피드 */}
      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Palette size={28} className="text-slate-300" />
          </div>
          <p className="text-sm font-medium text-slate-500">
            아직 게시된 컬러 매치가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            첫 번째 컬러 매치를 만들어보세요!
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {posts.map((p) => (
            <FeedCard key={p.id} post={p} />
          ))}
        </div>
      )}

      {composerOpen && (
        <PostComposer onClose={() => setComposerOpen(false)} />
      )}
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50">
        <Header />
        <Feed />
      </div>
    </AuthProvider>
  );
}

export default App;
