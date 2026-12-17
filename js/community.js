import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, MapPin, MessageCircle, Plus, Send, Trash2, X } from 'lucide-react';
import { CAFES } from './cafes.js';
import {
  createCommunityComment,
  createCommunityPost,
  deleteCommunityComment,
  deleteCommunityPost,
  generateDeleteSecret,
  mergePostsWithComments,
  subscribeToCommunityComments,
  subscribeToCommunityPosts,
  toggleCommunityPostLike,
} from './communityService.js';
import { MascotBear } from './mascotBear.js';
import { PageShell } from './pageShell.js';
import { loadStorage, saveStorage } from './storage.js';

const AVATAR_COLORS = ['#76383B', '#5A7299', '#7C6B57', '#4B644A', '#2B3648'];
const MAX_IMAGE_COUNT = 3;
const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 640;
const MAX_IMAGE_DATA_LENGTH = 180_000;

function renderCanvasWithLimit(img, maxDimension, qualities) {
  const { width, height } = img;
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, targetW, targetH);

  for (const q of qualities) {
    const encoded = canvas.toDataURL('image/jpeg', q);
    if (encoded.length <= MAX_IMAGE_DATA_LENGTH) {
      return encoded;
    }
  }
  return null;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('圖片讀取失敗'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('圖片格式不支援'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('無法解析圖片'));
      img.onload = () => {
        const primary = renderCanvasWithLimit(img, MAX_IMAGE_DIMENSION, [0.72, 0.55, 0.4]);
        if (primary) {
          resolve(primary);
          return;
        }
        const smaller = renderCanvasWithLimit(img, 480, [0.4]);
        if (smaller) {
          resolve(smaller);
          return;
        }
        reject(new Error('圖片壓縮後仍超過儲存上限，請換一張照片'));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function CommunityView({
  posts,
  cafes,
  isLoading = false,
  errorMessage = null,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onAddPost,
  onDeletePost,
  onJumpToCafeByTag,
}) {
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [filterTag, setFilterTag] = useState('');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [submittingComments, setSubmittingComments] = useState({});

  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');
  const [cafeTag, setCafeTag] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState(null);
  const [isDeletingTarget, setIsDeletingTarget] = useState(false);

  const visiblePosts = filterTag
    ? posts.filter((p) => p.cafeTag.toLowerCase().includes(filterTag.toLowerCase()))
    : posts;

  const suggestedCafes = cafeTag.trim()
    ? cafes
        .filter((c) => c.mainTitle.toLowerCase().includes(cafeTag.trim().toLowerCase()))
        .slice(0, 5)
    : [];

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    setUploadError('');
    const remainingSlots = MAX_IMAGE_COUNT - selectedImages.length;
    if (remainingSlots <= 0) {
      setUploadError(`最多只能附帶 ${MAX_IMAGE_COUNT} 張照片`);
      return;
    }

    const candidates = files.slice(0, remainingSlots);
    const validFiles = [];
    const errors = [];

    for (const file of candidates) {
      if (!file.type.startsWith('image/')) {
        errors.push(`「${file.name}」不是有效的圖片檔`);
        continue;
      }
      if (file.size > MAX_IMAGE_FILE_BYTES) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        errors.push(`「${file.name}」(${sizeMb}MB) 超過單張 5MB 上限`);
        continue;
      }
      validFiles.push(file);
    }

    if (files.length > remainingSlots) {
      errors.push(`一次最多選取 ${MAX_IMAGE_COUNT} 張照片，已自動略過多餘檔案`);
    }

    if (validFiles.length > 0) {
      setIsProcessingImages(true);
      try {
        const compressed = await Promise.all(validFiles.map((f) => compressImageFile(f)));
        setSelectedImages((prev) => [...prev, ...compressed].slice(0, MAX_IMAGE_COUNT));
      } catch (err) {
        errors.push(err instanceof Error ? err.message : '部分圖片壓縮失敗，請改選其他照片');
      } finally {
        setIsProcessingImages(false);
      }
    }

    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
  };

  const removeSelectedImage = (index) => {
    setUploadError('');
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const closeComposeModal = () => {
    if (isSubmittingPost) return;
    setUploadError('');
    setIsComposeOpen(false);
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!content.trim() || isProcessingImages || isSubmittingPost) return;
    setIsSubmittingPost(true);
    try {
      await onAddPost({
        author: authorName.trim() || '沒用的大學生',
        content: content.trim(),
        cafeTag: cafeTag.trim() || '不限時咖啡廳',
        images: selectedImages,
      });
      setAuthorName('');
      setContent('');
      setCafeTag('');
      setSelectedImages([]);
      setUploadError('');
      setIsComposeOpen(false);
    } catch {
      // Keep draft fields intact so user can retry
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteTarget || isDeletingTarget) return;
    setIsDeletingTarget(true);
    try {
      if (confirmDeleteTarget.type === 'post') {
        await onDeletePost(confirmDeleteTarget.id);
      } else {
        await onDeleteComment(confirmDeleteTarget.id);
      }
      setConfirmDeleteTarget(null);
    } catch {
      // Keep modal open to retry or cancel
    } finally {
      setIsDeletingTarget(false);
    }
  };

  const handleSubmitComment = async (e, postId) => {
    e.preventDefault();
    const draft = (commentDrafts[postId] || '').trim();
    if (!draft || submittingComments[postId]) return;

    setSubmittingComments((prev) => ({ ...prev, [postId]: true }));
    try {
      await onAddComment(postId, '路過常客', draft);
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch {
      // Keep draft text so user can retry
    } finally {
      setSubmittingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const emptyPhotoSlotsCount = Math.max(0, MAX_IMAGE_COUNT - selectedImages.length);

  return (
    <div className="min-h-[calc(100vh-4rem)] community-feed-page bg-[#F6F7F8] pb-24">
      <section className="relative bg-white py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <MascotBear
            alt="咖啡小熊左"
            className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 hidden sm:flex"
          />

          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="group relative flex-1 px-6 py-4 text-left text-sm sm:text-[15px] text-[#5B5F66] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#76383B] rounded-2xl"
          >
            <svg
              viewBox="0 0 640 76"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_3px_8px_rgba(35,31,32,0.06)] group-hover:drop-shadow-[0_5px_12px_rgba(118,56,59,0.14)] transition-all duration-150"
              aria-hidden="true"
            >
              <path
                d="M 28 7 C 190 2, 450 3, 612 7 C 629 8, 634 21, 634 38 C 634 55, 629 68, 612 69 C 450 73, 190 73, 28 69 C 11 68, 6 55, 6 38 C 6 21, 11 8, 28 7 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 22 8 C 186 2, 450 3, 612 7 C 629 8, 634 21, 634 38 C 634 55, 629 68, 612 69 C 450 73, 190 73, 28 69 C 11 68, 6 55, 6 38 C 6 25, 10 14, 17 10"
                fill="none"
                stroke="#231F20"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="group-hover:stroke-[#76383B] transition-colors duration-150"
              />
            </svg>

            <span className="relative z-10 text-[20px] font-medium text-[#4A4E55] group-hover:text-[#231F20] transition-colors">
              人，講點什麼...
            </span>
            <span className="relative z-10 px-3.5 py-1.5 rounded-xl bg-[#231F20] group-hover:bg-[#76383B] text-white text-[18px] font-semibold transition-colors shrink-0">
              發表筆記
            </span>
          </button>

          <MascotBear
            alt="咖啡小熊右"
            flipped
            className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 hidden sm:flex"
          />
        </div>

        <svg
          viewBox="0 0 1200 14"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 right-0 -bottom-[5px] w-full h-[10px]"
          aria-hidden="true"
        >
          <path
            d="M 0 7 Q 220 2, 460 7 T 920 6 T 1200 7"
            fill="none"
            stroke="#231F20"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </section>

      {filterTag && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between text-xs sm:text-sm text-[#5B5F66]">
          <span>
            正在篩選標籤：<strong className="text-[#231F20]">#{filterTag}</strong>
          </span>
          <button
            type="button"
            onClick={() => setFilterTag('')}
            className="text-[#76383B] hover:underline font-semibold"
          >
            顯示全部貼文
          </button>
        </div>
      )}

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {errorMessage && (
          <div className="relative px-6 py-5 text-center">
            <svg
              viewBox="0 0 640 110"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M 28 8 C 190 3, 450 3, 612 8 C 629 10, 634 30, 634 55 C 634 80, 629 100, 612 102 C 450 107, 190 107, 28 102 C 11 100, 6 80, 6 55 C 6 30, 11 10, 28 8 Z"
                fill="#FFFFFF"
                stroke="#76383B"
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <p className="relative z-10 text-sm font-medium text-[#76383B]">{errorMessage}</p>
          </div>
        )}

        {isLoading && posts.length === 0 && (
          <div className="relative px-6 py-10 text-center">
            <svg
              viewBox="0 0 640 140"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M 32 10 C 195 4, 445 4, 608 10 C 628 12, 634 38, 634 70 C 634 102, 628 128, 608 130 C 445 136, 195 136, 32 130 C 12 128, 6 102, 6 70 C 6 38, 12 12, 32 10 Z"
                fill="#FFFFFF"
                stroke="#231F20"
                strokeWidth="3.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <p className="relative z-10 text-sm sm:text-base font-medium text-[#5B5F66]">
              正在同步各裝置的咖啡廳筆記…
            </p>
          </div>
        )}

        {!isLoading && !errorMessage && visiblePosts.length === 0 && (
          <div className="relative px-6 py-10 text-center space-y-3">
            <svg
              viewBox="0 0 640 150"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <path
                d="M 32 10 C 195 4, 445 4, 608 10 C 628 12, 634 40, 634 75 C 634 110, 628 138, 608 140 C 445 146, 195 146, 32 140 C 12 138, 6 110, 6 75 C 6 40, 12 12, 32 10 Z"
                fill="#FFFFFF"
                stroke="#231F20"
                strokeWidth="3.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <p className="relative z-10 text-sm sm:text-base text-[#5B5F66]">
              {filterTag
                ? '目前還沒有符合標籤的探店筆記。'
                : '互動區目前還是空的，快來寫下第一則咖啡廳筆記吧！'}
            </p>
            <button
              type="button"
              onClick={() => (filterTag ? setFilterTag('') : setIsComposeOpen(true))}
              className="relative z-10 inline-flex items-center px-4 py-2 rounded-xl bg-[#231F20] hover:bg-[#76383B] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              {filterTag ? '顯示全部貼文' : '寫下第一則筆記'}
            </button>
          </div>
        )}

        {visiblePosts.map((post) => {
          const isCommenting = !!submittingComments[post.id];
          return (
            <article key={post.id} className="relative pt-7 pb-6 px-6 sm:px-8">
              <svg
                viewBox="0 0 640 360"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_4px_12px_rgba(35,31,32,0.07)]"
                aria-hidden="true"
              >
                <path
                  d="M 34 10 C 200 4, 440 4, 606 10 C 628 13, 634 36, 634 68 L 634 292 C 634 324, 628 347, 606 350 C 440 356, 200 356, 34 350 C 12 347, 6 324, 6 292 L 6 68 C 6 36, 12 13, 34 10 Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M 28 11 C 194 4, 440 4, 606 10 C 628 13, 634 36, 634 68 L 634 292 C 634 324, 628 347, 606 350 C 440 356, 200 356, 34 350 C 12 347, 6 324, 6 292 L 6 68 C 6 44, 10 26, 20 17"
                  fill="none"
                  stroke="#231F20"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div
                className="absolute -top-4 left-6 z-20 w-[45px] h-[45px] rounded-full border-[2.5px] border-[#231F20] shadow-xs flex items-center justify-center text-white text-[20px] font-bold"
                style={{ backgroundColor: post.avatarColor }}
                aria-hidden="true"
              >
                {post.author.slice(0, 1)}
              </div>

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 mb-3 pt-1">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-[20px] font-bold text-[#231F20] truncate">
                      {post.author}
                    </span>
                    <span className="text-[#AEB5C0]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[18px] text-[#6A6E75] shrink-0">{post.createdAt}</span>
                  </div>

                  <div className="flex items-center gap-2 h-[28px] shrink-0">
                    {post.canDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteTarget({ type: 'post', id: post.id })}
                        className="inline-flex items-center gap-1 h-[30px] font-medium text-[#6A6E75] hover:text-[#76383B] bg-white border-[1.5px] border-[#231F20]/20 hover:border-[#76383B] px-2.5 rounded-xl transition-colors"
                        aria-label="刪除這則自己的貼文"
                        title="刪除這則筆記"
                      >
                        <Trash2 className="w-[18px] h-[18px]" />
                        <span className="text-[16px]">刪除</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      className={`inline-flex items-center justify-center gap-1.5 h-[30px] min-w-[60px] font-semibold transition-colors px-2.5 rounded-xl border-[1.5px] ${
                        post.likedByMe
                          ? 'text-[#76383B] bg-[#F3E9E9] border-[#76383B]'
                          : 'text-[#5B5F66] bg-white border-[#231F20]/20 hover:border-[#231F20] hover:text-[#76383B]'
                      }`}
                      aria-label="喜歡這則貼文"
                    >
                      <Heart
                        className={`w-[18px] h-[18px] ${post.likedByMe ? 'fill-[#76383B]' : ''}`}
                      />
                      <span className="font-tabular text-[18px]">{post.likes}</span>
                    </button>
                  </div>
                </div>

                <p className="text-[20px] text-[#231F20] leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                {post.images.length > 0 && (
                  <div
                    className={`mt-4 grid gap-3 ${
                      post.images.length === 1
                        ? 'grid-cols-1 max-w-[260px] sm:max-w-[300px]'
                        : post.images.length === 2
                        ? 'grid-cols-2 max-w-[440px]'
                        : 'grid-cols-3 max-w-[520px]'
                    }`}
                  >
                    {post.images.map((imgUrl, idx) => (
                      <button
                        key={`${post.id}_img_${idx}`}
                        type="button"
                        onClick={() => setPreviewImage(imgUrl)}
                        className={`aspect-[4/3] w-full rounded-xl overflow-hidden border-[2px] border-[#231F20] bg-[#F6F7F8] cursor-zoom-in block ${
                          post.images.length === 1
                            ? 'max-h-[210px]'
                            : post.images.length === 2
                            ? 'max-h-[165px]'
                            : 'max-h-[145px]'
                        }`}
                        aria-label={`放大檢視 ${post.cafeTag} 分享照片 ${idx + 1}`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${post.cafeTag} 分享照片 ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[#6A6E75]">
                    <MessageCircle className="w-[18px] h-[18px]" />
                    <span className="font-['Plus_Jakarta_Sans','Noto_Sans_TC',sans-serif] text-[18px]">
                      {post.comments.length} 則討論
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => onJumpToCafeByTag(post.cafeTag)}
                    className="inline-flex items-center gap-1 font-semibold text-[#76383B] hover:text-[#231F20] transition-colors"
                    title="在地圖尋找這間咖啡廳"
                  >
                    <MapPin className="w-[20px] h-[20px]" />
                    <span className="text-[18px]">#{post.cafeTag}</span>
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t-2 border-dashed border-[#231F20]/20 space-y-3">
                  {post.comments.length > 0 && (
                    <div className="space-y-2">
                      {post.comments.map((comment) => (
                        <div key={comment.id} className="flex items-start gap-2.5">
                          <span
                            className="w-[14px] h-[14px] text-[18px] rounded-full border border-[#231F20] mt-1 shrink-0"
                            style={{ backgroundColor: comment.color }}
                            aria-hidden="true"
                          />
                          <div className="flex-1 text-[#231F20] leading-snug">
                            <span className="text-[16px] font-semibold mr-1.5">
                              {comment.author}
                            </span>
                            <span className="text-[16px] text-[#5B5F66]">{comment.text}</span>
                          </div>
                          {comment.canDelete && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteTarget({ type: 'comment', id: comment.id })
                              }
                              className="inline-flex items-center gap-1 font-medium text-[#6A6E75] hover:text-[#76383B] px-1.5 py-0.5 rounded-lg hover:bg-[#F3E9E9]/70 transition-colors shrink-0"
                              aria-label="刪除自己的留言"
                              title="刪除這則留言"
                            >
                              <Trash2 className="w-[16px] h-[16px]" />
                              <span className="text-[16px]">刪除</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleSubmitComment(e, post.id)}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={commentDrafts[post.id] || ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      disabled={isCommenting}
                      placeholder="寫下你的探店留言…"
                      className="flex-1 bg-white border-[2px] border-[#231F20] focus:border-[#76383B] rounded-xl px-3.5 py-2 text-[16px] text-[#231F20] placeholder:text-[#7D828B] focus:outline-none transition-colors disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={isCommenting}
                      className="px-4 py-2 rounded-xl bg-[#231F20] hover:bg-[#76383B] disabled:opacity-60 border-[2px] border-[#231F20] hover:border-[#76383B] text-white font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <Send className="w-[16px] h-[16px]" />
                      <span className="text-[16px]">{isCommenting ? '送出中…' : '送出'}</span>
                    </button>
                  </form>
                </div>
              </div>
            </article>
          );
        })}
      </main>

      <button
        type="button"
        onClick={() => setIsComposeOpen(true)}
        className="fixed bottom-6 right-6 z-30 w-[65px] h-[65px] rounded-full bg-[#76383B] hover:bg-[#231F20] text-white border-[2.5px] border-[#231F20] shadow-[0_6px_16px_rgba(35,31,32,0.22)] flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231F20]"
        aria-label="新增貼文"
        title="新增探店筆記"
      >
        <Plus className="w-[40px] h-[40px]" />
      </button>

      {isComposeOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeComposeModal();
          }}
        >
          <div className="relative w-[514px] max-w-full px-6 py-5 sm:px-7 sm:py-6">
            <svg
              viewBox="0 0 520 620"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_10px_24px_rgba(35,31,32,0.18)]"
              aria-hidden="true"
            >
              <path
                d="M 42 12 C 175 4, 345 4, 478 12 C 504 15, 512 40, 512 76 L 512 544 C 512 580, 504 605, 478 608 C 345 616, 175 616, 42 608 C 16 605, 8 580, 8 544 L 8 76 C 8 40, 16 15, 42 12 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 34 13 C 170 4, 345 4, 478 12 C 504 15, 512 40, 512 76 L 512 544 C 512 580, 504 605, 478 608 C 345 616, 175 616, 42 608 C 16 605, 8 580, 8 544 L 8 76 C 8 50, 12 32, 22 21"
                fill="none"
                stroke="#231F20"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="relative z-10">
              <div className="pb-3 mb-4 border-b-2 border-dashed border-[#231F20]/20 flex items-center justify-between">
                <h2 className="font-editorial text-[25px] font-bold text-[#231F20]">
                  分享咖啡廳筆記
                </h2>
                <button
                  type="button"
                  onClick={closeComposeModal}
                  disabled={isSubmittingPost}
                  className="w-8 h-8 rounded-xl border-[1.5px] border-transparent hover:border-[#231F20] flex items-center justify-center text-[#5B5F66] hover:bg-[#F6F7F8] hover:text-[#231F20] transition-colors disabled:opacity-50"
                  aria-label="關閉"
                >
                  <X className="w-[30px] h-[30px]" />
                </button>
              </div>

              <form onSubmit={handleSubmitPost} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[16px] font-semibold text-[#5B5F66] mb-1">
                      你的稱呼
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      disabled={isSubmittingPost}
                      placeholder="例如：沒用的大學生"
                      className="w-full px-3 py-2 leading-normal rounded-xl bg-white border-[2px] border-[#231F20] text-[16px] focus:outline-none focus:border-[#76383B] disabled:opacity-60"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-[16px] font-semibold text-[#5B5F66] mb-1">
                      標記咖啡廳 (#標籤)
                    </label>
                    <input
                      type="text"
                      value={cafeTag}
                      onChange={(e) => setCafeTag(e.target.value)}
                      disabled={isSubmittingPost}
                      placeholder="輸入店名或關鍵字…"
                      className="w-full px-3 py-2 leading-normal rounded-xl bg-white border-[2px] border-[#231F20] text-[16px] focus:outline-none focus:border-[#76383B] disabled:opacity-60"
                    />
                    {suggestedCafes.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border-[2px] border-[#231F20] rounded-xl shadow-lg z-20 divide-y divide-[#ECEEEF] overflow-hidden">
                        {suggestedCafes.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCafeTag(c.mainTitle)}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-[#F6F7F8] text-[#231F20]"
                          >
                            {c.mainTitle} · {c.district}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[16px] font-semibold text-[#5B5F66] mb-1">
                    心得內容
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={isSubmittingPost}
                    placeholder="插座好插嗎？冷氣夠冷嗎？分享你的真實體驗…"
                    className="w-full h-[80px] resize-none px-3 py-2 rounded-xl bg-white border-[2px] border-[#231F20] text-[16px] focus:outline-none focus:border-[#76383B] disabled:opacity-60"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[16px] font-semibold text-[#5B5F66]">
                        附帶照片 ({selectedImages.length}/{MAX_IMAGE_COUNT})
                      </span>
                      <span className="ml-2 text-[14px] text-[#7D828B]">
                        {isProcessingImages ? '照片處理中…' : '單張上限 5MB，將自動縮放儲存'}
                      </span>
                    </div>
                  </div>

                  {uploadError && (
                    <p className="mb-2 text-xs font-medium text-[#76383B] bg-[#F3E9E9] border-[1.5px] border-[#76383B] rounded-xl px-3 py-1.5">
                      {uploadError}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2.5">
                    {selectedImages.map((imgUrl, idx) => (
                      <div
                        key={`selected_${idx}`}
                        className="relative aspect-[4/3] rounded-xl overflow-hidden border-[2px] border-[#231F20] bg-white"
                      >
                        <img
                          src={imgUrl}
                          alt={`已選照片 ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeSelectedImage(idx)}
                          disabled={isSubmittingPost}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#231F20]/85 hover:bg-[#76383B] text-white flex items-center justify-center transition-colors disabled:opacity-50"
                          aria-label={`移除照片 ${idx + 1}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    {Array.from({ length: emptyPhotoSlotsCount }).map((_, idx) => (
                      <label
                        key={`empty_slot_${idx}`}
                        className="aspect-[4/3] rounded-xl border-[2px] border-dashed border-[#231F20]/45 hover:border-[#231F20] bg-white hover:bg-[#FAF9F5] flex items-center justify-center cursor-pointer transition-colors group"
                        aria-label="新增照片"
                      >
                        <Plus className="w-[25px] h-[25px] text-[#5B5F66] group-hover:text-[#231F20] transition-colors" />
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={isProcessingImages || isSubmittingPost}
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeComposeModal}
                    disabled={isSubmittingPost}
                    className="px-4 py-2 rounded-xl text-[18px] font-medium text-[#5B5F66] hover:bg-[#F6F7F8] disabled:opacity-50"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingImages || isSubmittingPost}
                    className="px-5 py-2 rounded-xl bg-[#231F20] hover:bg-[#76383B] disabled:opacity-60 text-white text-[18px] font-semibold transition-colors"
                  >
                    {isSubmittingPost ? '發布中…' : '發布筆記'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingTarget) {
              setConfirmDeleteTarget(null);
            }
          }}
        >
          <div className="relative w-full max-w-sm px-6 py-6">
            <svg
              viewBox="0 0 380 220"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_10px_24px_rgba(35,31,32,0.18)]"
              aria-hidden="true"
            >
              <path
                d="M 28 10 C 130 4, 250 4, 352 10 C 368 12, 372 28, 372 52 L 372 168 C 372 192, 368 208, 352 210 C 250 216, 130 216, 28 210 C 12 208, 8 192, 8 168 L 8 52 C 8 28, 12 12, 28 10 Z"
                fill="#FFFFFF"
              />
              <path
                d="M 22 11 C 126 4, 250 4, 352 10 C 368 12, 372 28, 372 52 L 372 168 C 372 192, 368 208, 352 210 C 250 216, 130 216, 28 210 C 12 208, 8 192, 8 168 L 8 52 C 8 34, 11 21, 17 15"
                fill="none"
                stroke="#231F20"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <div className="relative z-10 space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-editorial text-lg font-bold text-[#231F20]">
                  {confirmDeleteTarget.type === 'post' ? '刪除這則筆記？' : '刪除這則留言？'}
                </h3>
                <p className="text-xs sm:text-sm text-[#5B5F66] leading-relaxed">
                  {confirmDeleteTarget.type === 'post'
                    ? '刪除後所有裝置上的互動區都會同步移除這則貼文，無法復原。'
                    : '刪除後所有裝置上的這則留言都會同步移除，無法復原。'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteTarget(null)}
                  disabled={isDeletingTarget}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#5B5F66] hover:bg-[#F6F7F8] disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeletingTarget}
                  className="px-4 py-2 rounded-xl bg-[#76383B] hover:bg-[#5E2B2E] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  {isDeletingTarget ? '刪除中…' : '確定刪除'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-[#231F20]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-2xl max-h-[85vh] bg-white border-[3px] border-[#231F20] rounded-2xl shadow-[0_12px_30px_rgba(35,31,32,0.28)] p-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute -top-3.5 -right-3.5 w-9 h-9 rounded-full bg-white border-[2.5px] border-[#231F20] text-[#231F20] hover:bg-[#76383B] hover:text-white flex items-center justify-center shadow-sm transition-colors"
              aria-label="關閉預覽"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewImage}
              alt="貼文放大圖片"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[78vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function CommunityFeedSection({ onSelectCafeOnMap, onNavigate, showToast }) {
  const [likedPostIds, setLikedPostIds] = useState(() =>
    loadStorage('cafe_notes_liked_posts', [])
  );
  const [ownPostSecrets, setOwnPostSecrets] = useState(() =>
    loadStorage('cafe_notes_own_post_secrets', {})
  );
  const [ownCommentSecrets, setOwnCommentSecrets] = useState(() =>
    loadStorage('cafe_notes_own_comment_secrets', {})
  );

  const [storedPosts, setStoredPosts] = useState([]);
  const [commentsByPost, setCommentsByPost] = useState({});
  const [isCommunityLoading, setIsCommunityLoading] = useState(true);
  const [communityError, setCommunityError] = useState(null);

  useEffect(() => {
    saveStorage('cafe_notes_liked_posts', likedPostIds);
  }, [likedPostIds]);

  useEffect(() => {
    saveStorage('cafe_notes_own_post_secrets', ownPostSecrets);
  }, [ownPostSecrets]);

  useEffect(() => {
    saveStorage('cafe_notes_own_comment_secrets', ownCommentSecrets);
  }, [ownCommentSecrets]);

  useEffect(() => {
    const unsubPosts = subscribeToCommunityPosts(
      (nextPosts) => {
        setStoredPosts(nextPosts);
        setIsCommunityLoading(false);
        setCommunityError(null);
      },
      () => {
        setIsCommunityLoading(false);
        setCommunityError('目前無法連線至雲端互動區，請稍後再試。');
      }
    );

    const unsubComments = subscribeToCommunityComments((nextComments) => {
      setCommentsByPost(nextComments);
    });

    return () => {
      unsubPosts();
      unsubComments();
    };
  }, []);

  const ownPostIds = useMemo(() => Object.keys(ownPostSecrets), [ownPostSecrets]);
  const ownCommentIds = useMemo(() => Object.keys(ownCommentSecrets), [ownCommentSecrets]);

  const posts = useMemo(
    () =>
      mergePostsWithComments(
        storedPosts,
        commentsByPost,
        likedPostIds,
        ownPostIds,
        ownCommentIds
      ),
    [storedPosts, commentsByPost, likedPostIds, ownPostIds, ownCommentIds]
  );

  const handleToggleLike = async (postId) => {
    const currentlyLiked = likedPostIds.includes(postId);
    const nextLiked = !currentlyLiked;

    setLikedPostIds((prev) =>
      nextLiked ? [...prev, postId] : prev.filter((id) => id !== postId)
    );

    try {
      await toggleCommunityPostLike(postId, nextLiked);
    } catch {
      setLikedPostIds((prev) =>
        currentlyLiked ? [...prev, postId] : prev.filter((id) => id !== postId)
      );
      showToast('按讚更新失敗，請稍後再試');
    }
  };

  const handleAddComment = async (postId, author, text) => {
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const deleteSecret = generateDeleteSecret();
    try {
      const commentId = await createCommunityComment({
        postId,
        author,
        color,
        text,
        deleteSecret,
      });
      setOwnCommentSecrets((prev) => ({ ...prev, [commentId]: deleteSecret }));
      showToast('已送出留言並同步儲存');
    } catch {
      showToast('留言儲存失敗，請稍後再試');
      throw new Error('comment_failed');
    }
  };

  const handleDeleteComment = async (commentId) => {
    const secret = ownCommentSecrets[commentId];
    if (!secret) {
      showToast('只能刪除自己的留言');
      return;
    }
    try {
      await deleteCommunityComment(commentId, secret);
      setOwnCommentSecrets((prev) => {
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
      showToast('已刪除這則留言');
    } catch {
      showToast('刪除留言失敗，請稍後再試');
      throw new Error('delete_comment_failed');
    }
  };

  const handleAddPost = async (payload) => {
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const deleteSecret = generateDeleteSecret();
    try {
      const postId = await createCommunityPost({
        ...payload,
        avatarColor: color,
        deleteSecret,
      });
      setOwnPostSecrets((prev) => ({ ...prev, [postId]: deleteSecret }));
      showToast('已發布你的咖啡廳筆記並同步至所有裝置');
    } catch {
      showToast('發布筆記失敗，請檢查內容或圖片大小後再試');
      throw new Error('post_failed');
    }
  };

  const handleDeletePost = async (postId) => {
    const secret = ownPostSecrets[postId];
    if (!secret) {
      showToast('只能刪除自己發表的筆記');
      return;
    }
    try {
      await deleteCommunityPost(postId, secret);
      setOwnPostSecrets((prev) => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      setLikedPostIds((prev) => prev.filter((id) => id !== postId));
      showToast('已刪除這則筆記');
    } catch {
      showToast('刪除筆記失敗，請稍後再試');
      throw new Error('delete_failed');
    }
  };

  const handleJumpToCafeByTag = (tag) => {
    const clean = tag.trim().toLowerCase();
    const matched = CAFES.find(
      (c) =>
        c.mainTitle.toLowerCase().includes(clean) ||
        c.fullName.toLowerCase().includes(clean)
    );
    if (matched) {
      onSelectCafeOnMap(matched.id);
    } else {
      onNavigate('map');
    }
  };

  return (
    <CommunityView
      posts={posts}
      cafes={CAFES}
      isLoading={isCommunityLoading}
      errorMessage={communityError}
      onToggleLike={handleToggleLike}
      onAddComment={handleAddComment}
      onDeleteComment={handleDeleteComment}
      onAddPost={handleAddPost}
      onDeletePost={handleDeletePost}
      onJumpToCafeByTag={handleJumpToCafeByTag}
    />
  );
}

function CommunityPage() {
  return (
    <PageShell currentView="community">
      {({ onSelectCafeOnMap, onNavigate, showToast }) => (
        <CommunityFeedSection
          onSelectCafeOnMap={onSelectCafeOnMap}
          onNavigate={onNavigate}
          showToast={showToast}
        />
      )}
    </PageShell>
  );
}

createRoot(document.getElementById('root')).render(<CommunityPage />);
