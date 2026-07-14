import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  runTransaction,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { ColorPost, ColorComment, ColorStop } from './types';

const POSTS = 'colorPosts';
const COMMENTS = 'comments';

export interface PostInput {
  uid: string;
  authorName: string;
  authorPhotoURL: string | null;
  colors: ColorStop[];
}

export async function createPost(input: PostInput): Promise<void> {
  await addDoc(collection(db, POSTS), {
    uid: input.uid,
    authorName: input.authorName,
    authorPhotoURL: input.authorPhotoURL ?? '',
    colors: input.colors,
    likeCount: 0,
    likedBy: [],
    createdAt: serverTimestamp(),
  });
}

export function subscribePosts(cb: (posts: ColorPost[]) => void): () => void {
  const q = query(collection(db, POSTS), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const posts = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt as Timestamp | null;
        return {
          id: d.id,
          uid: data.uid,
          authorName: data.authorName,
          authorPhotoURL: data.authorPhotoURL || null,
          colors: data.colors ?? [],
          likeCount: data.likeCount ?? 0,
          likedBy: data.likedBy ?? [],
          createdAt: ts ? ts.toMillis() : Date.now(),
        } as ColorPost;
      });
      cb(posts);
    },
    (err) => console.error('posts subscribe error:', err),
  );
}

export async function toggleLike(
  postId: string,
  uid: string,
  liked: boolean,
): Promise<void> {
  const ref = doc(db, POSTS, postId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const data = snap.data();
    const count: number = data.likeCount ?? 0;
    if (liked) {
      tx.update(ref, {
        likedBy: arrayRemove(uid),
        likeCount: Math.max(0, count - 1),
      });
    } else {
      tx.update(ref, {
        likedBy: arrayUnion(uid),
        likeCount: count + 1,
      });
    }
  });
}

export async function deletePost(postId: string): Promise<void> {
  await deleteDoc(doc(db, POSTS, postId));
}

// --- 댓글 ---

export interface CommentInput {
  postId: string;
  uid: string;
  authorName: string;
  authorPhotoURL: string | null;
  text: string;
}

export async function addComment(input: CommentInput): Promise<void> {
  await addDoc(collection(db, POSTS, input.postId, COMMENTS), {
    uid: input.uid,
    authorName: input.authorName,
    authorPhotoURL: input.authorPhotoURL ?? '',
    text: input.text,
    createdAt: serverTimestamp(),
  });
}

export async function deleteComment(
  postId: string,
  commentId: string,
): Promise<void> {
  await deleteDoc(doc(db, POSTS, postId, COMMENTS, commentId));
}

export function subscribeComments(
  postId: string,
  cb: (comments: ColorComment[]) => void,
): () => void {
  const q = query(
    collection(db, POSTS, postId, COMMENTS),
    orderBy('createdAt', 'asc'),
  );
  return onSnapshot(
    q,
    (snap) => {
      const comments = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt as Timestamp | null;
        return {
          id: d.id,
          postId,
          uid: data.uid,
          authorName: data.authorName,
          authorPhotoURL: data.authorPhotoURL || null,
          text: data.text,
          createdAt: ts ? ts.toMillis() : Date.now(),
        } as ColorComment;
      });
      cb(comments);
    },
    (err) => console.error('comments subscribe error:', err),
  );
}
