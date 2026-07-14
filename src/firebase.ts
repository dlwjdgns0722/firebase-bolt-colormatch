import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ============================================================
//  Firebase 설정값
//  아래 apiKey / authDomain / projectId 등의 값을
//  본인의 Firebase Console > 프로젝트 설정에서 복사해서 붙여넣으세요.
// ============================================================
export const firebaseConfig = {
  apiKey: "AIzaSyCib9ZtmHJdm1v3jURT8cLVA5MHYdxWEEI",
  authDomain: "vibe-test-day2.firebaseapp.com",
  projectId: "vibe-test-day2",
  storageBucket: "vibe-test-day2.firebasestorage.app",
  messagingSenderId: "5575400097",
  appId: "1:5575400097:web:911d0a59a9af8db9c06ee0"
};

// ------------------------------------------------------------
// Firebase 초기화
// ------------------------------------------------------------
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
// 로그인 상태를 브라우저에 유지 (새로고침해도 로그인 유지)
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.error('Auth persistence 설정 실패:', err);
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(app);

export default app;
