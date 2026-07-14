export interface ColorStop {
  /** "R,G,B" 문자열 — Firestore에 저장하기 편하도록 정규화한 형태 */
  rgb: string;
  /** 0~100 사이 비율(%) */
  percent: number;
}

export interface ColorPost {
  id: string;
  uid: string;          // 작성자 uid
  authorName: string;  // 작성자 표시 이름
  authorPhotoURL: string | null;
  colors: ColorStop[];
  createdAt: number;   // epoch ms
  likeCount: number;
  likedBy: string[];   // 좋아요 누른 사용자 uid 배열
}

export interface ColorComment {
  id: string;
  postId: string;
  uid: string;
  authorName: string;
  authorPhotoURL: string | null;
  text: string;
  createdAt: number;
}
