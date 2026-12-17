import {
  collection,
  doc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase.js';

const POSTS_COLLECTION = 'community_posts';
const COMMENTS_COLLECTION = 'community_comments';
const LEGACY_SEED_IDS = ['post_seed_1', 'post_seed_2', 'post_seed_3'];
const LEGACY_COMMENT_IDS = ['comment_1_1', 'comment_2_1', 'comment_2_2'];
const LEGACY_RESET_CUTOFF_MS = 1797430950000; // 2026-12-16T14:22:30Z

function formatRelativeTime(createdAtMs) {
  if (!createdAtMs) return '剛剛';
  const diffSec = Math.max(0, Math.floor((Date.now() - createdAtMs) / 1000));
  if (diffSec < 60) return '剛剛';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} 小時前`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} 天前`;
  const d = new Date(createdAtMs);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function toMillis(val) {
  if (val instanceof Timestamp) return val.toMillis();
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof val.toMillis === 'function'
  ) {
    return val.toMillis();
  }
  return null;
}

function sanitizeHexColor(raw, fallback = '#76383B') {
  return /^#[0-9A-Fa-f]{6}$/.test(raw) ? raw : fallback;
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateDeleteSecret() {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(24);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}_${Math.random()
    .toString(36)
    .slice(2)}`;
}

function sha256FallbackHex(input) {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(padLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

  const w = new Uint32Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H, (n) => n.toString(16).padStart(8, '0')).join('');
}

export async function computeSha256Hex(input) {
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return sha256FallbackHex(input);
}

export function subscribeToCommunityPosts(onData, onError) {
  const postsQuery = query(
    collection(db, POSTS_COLLECTION),
    where('visibility', '==', 'public'),
    limit(50)
  );

  return onSnapshot(
    postsQuery,
    (snapshot) => {
      const list = [];

      for (const d of snapshot.docs) {
        const data = d.data();
        const serverMs = toMillis(data.createdAt);
        const isLegacy =
          LEGACY_SEED_IDS.includes(d.id) ||
          d.id.startsWith('post_seed_') ||
          (serverMs !== null && serverMs < LEGACY_RESET_CUTOFF_MS);

        if (isLegacy) {
          continue;
        }

        const createdAtMs = serverMs ?? Date.now();
        list.push({
          id: d.id,
          author: typeof data.author === 'string' ? data.author : '沒用的大學生',
          avatarColor: typeof data.avatarColor === 'string' ? data.avatarColor : '#76383B',
          content: typeof data.content === 'string' ? data.content : '',
          cafeTag: typeof data.cafeTag === 'string' ? data.cafeTag : '不限時咖啡廳',
          images: Array.isArray(data.images)
            ? data.images.filter((img) => typeof img === 'string').slice(0, 3)
            : [],
          likes: typeof data.likes === 'number' ? data.likes : 0,
          createdAtMs,
          createdAtLabel: formatRelativeTime(createdAtMs),
        });
      }

      list.sort((a, b) => {
        if (b.createdAtMs !== a.createdAtMs) return b.createdAtMs - a.createdAtMs;
        return a.id.localeCompare(b.id);
      });

      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, POSTS_COLLECTION);
      } catch (wrapped) {
        console.error(wrapped);
      }
    }
  );
}

export function subscribeToCommunityComments(onData, onError) {
  const commentsQuery = query(
    collection(db, COMMENTS_COLLECTION),
    where('visibility', '==', 'public'),
    limit(200)
  );

  return onSnapshot(
    commentsQuery,
    (snapshot) => {
      const items = [];

      for (const d of snapshot.docs) {
        const data = d.data();
        const postId = typeof data.postId === 'string' ? data.postId : '';
        const serverMs = toMillis(data.createdAt);
        const isLegacy =
          LEGACY_COMMENT_IDS.includes(d.id) ||
          postId.startsWith('post_seed_') ||
          (serverMs !== null && serverMs < LEGACY_RESET_CUTOFF_MS);

        if (isLegacy) {
          continue;
        }

        const createdAtMs = serverMs ?? Date.now();
        items.push({
          id: d.id,
          postId,
          author: typeof data.author === 'string' ? data.author : '路過常客',
          color: typeof data.color === 'string' ? data.color : '#5A7299',
          text: typeof data.text === 'string' ? data.text : '',
          createdAtMs,
          createdAt: formatRelativeTime(createdAtMs),
        });
      }

      items.sort((a, b) => {
        if (a.createdAtMs !== b.createdAtMs) return a.createdAtMs - b.createdAtMs;
        return a.id.localeCompare(b.id);
      });

      const grouped = {};
      for (const item of items) {
        if (!item.postId) continue;
        if (!grouped[item.postId]) grouped[item.postId] = [];
        grouped[item.postId].push({
          id: item.id,
          author: item.author,
          color: item.color,
          text: item.text,
          createdAt: item.createdAt,
        });
      }

      onData(grouped);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, COMMENTS_COLLECTION);
      } catch (wrapped) {
        console.error(wrapped);
      }
    }
  );
}

export async function createCommunityPost(payload) {
  const id = createId('post');
  const cleanAuthor = payload.author.trim().slice(0, 40) || '沒用的大學生';
  const cleanContent = payload.content.trim().slice(0, 1000);
  const cleanTag = payload.cafeTag.trim().slice(0, 80) || '不限時咖啡廳';
  const cleanImages = payload.images
    .filter((img) => typeof img === 'string' && img.length > 0 && img.length <= 200000)
    .slice(0, 3);
  const deleteHash = await computeSha256Hex(payload.deleteSecret);

  try {
    await setDoc(doc(db, POSTS_COLLECTION, id), {
      author: cleanAuthor,
      avatarColor: sanitizeHexColor(payload.avatarColor),
      content: cleanContent,
      cafeTag: cleanTag,
      images: cleanImages,
      likes: 0,
      createdAt: serverTimestamp(),
      visibility: 'public',
      deleteHash,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${POSTS_COLLECTION}/${id}`);
  }
}

export async function deleteCommunityPost(postId, deleteSecret) {
  try {
    await updateDoc(doc(db, POSTS_COLLECTION, postId), {
      visibility: 'deleted',
      deleteSecret,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${POSTS_COLLECTION}/${postId}`);
  }
}

export async function createCommunityComment(payload) {
  const id = createId('comment');
  const cleanAuthor = payload.author.trim().slice(0, 40) || '路過常客';
  const cleanText = payload.text.trim().slice(0, 400);
  const deleteHash = await computeSha256Hex(payload.deleteSecret);

  try {
    await setDoc(doc(db, COMMENTS_COLLECTION, id), {
      postId: payload.postId,
      author: cleanAuthor,
      color: sanitizeHexColor(payload.color),
      text: cleanText,
      createdAt: serverTimestamp(),
      visibility: 'public',
      deleteHash,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COMMENTS_COLLECTION}/${id}`);
  }
}

export async function deleteCommunityComment(commentId, deleteSecret) {
  try {
    await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
      visibility: 'deleted',
      deleteSecret,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COMMENTS_COLLECTION}/${commentId}`);
  }
}

export async function toggleCommunityPostLike(postId, nextLiked) {
  try {
    await updateDoc(doc(db, POSTS_COLLECTION, postId), {
      likes: increment(nextLiked ? 1 : -1),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${POSTS_COLLECTION}/${postId}`);
  }
}

export function mergePostsWithComments(
  posts,
  commentsByPost,
  likedIds,
  ownPostIds,
  ownCommentIds
) {
  return posts.map((post) => ({
    id: post.id,
    author: post.author,
    avatarColor: post.avatarColor,
    content: post.content,
    cafeTag: post.cafeTag,
    images: post.images,
    likes: post.likes,
    likedByMe: likedIds.includes(post.id),
    canDelete: ownPostIds.includes(post.id),
    createdAt: post.createdAtLabel,
    comments: (commentsByPost[post.id] || []).map((comment) => ({
      ...comment,
      canDelete: ownCommentIds.includes(comment.id),
    })),
  }));
}
