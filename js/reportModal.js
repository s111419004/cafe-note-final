import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Flag, X } from 'lucide-react';
import { CRYING_BEAR_IMAGE } from './cafeHelpers.js';

const ISSUE_TYPES = [
  '營業時間有誤',
  '已歇業 / 搬遷',
  '插座或限時規定更新',
  '地圖位置偏移',
  '其他建議或錯誤',
];

export function ReportModal({
  isOpen,
  initialCafeName = '',
  onClose,
  onSubmitReport,
}) {
  const [cafeName, setCafeName] = useState(initialCafeName);
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCafeName(initialCafeName);
      setSubmitted(false);
    }
  }, [isOpen, initialCafeName]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!details.trim()) return;
    onSubmitReport({
      cafeName: cafeName.trim() || '未指定店家',
      issueType,
      details: details.trim(),
    });
    setSubmitted(true);
    setDetails('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231F20]/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md px-7 py-6 sm:px-8 sm:py-7">
        {/* Hand-drawn black-and-white doodle frame */}
        <svg
          viewBox="0 0 460 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_8px_20px_rgba(35,31,32,0.16)]"
          aria-hidden="true"
        >
          <path
            d="M 42 12 C 155 4, 305 4, 418 12 C 444 15, 452 38, 452 72 L 452 448 C 452 482, 444 505, 418 508 C 305 516, 155 516, 42 508 C 16 505, 8 482, 8 448 L 8 72 C 8 38, 16 15, 42 12 Z"
            fill="#FFFFFF"
          />
          <path
            d="M 34 13 C 150 4, 305 4, 418 12 C 444 15, 452 38, 452 72 L 452 448 C 452 482, 444 505, 418 508 C 305 516, 155 516, 42 508 C 16 505, 8 482, 8 448 L 8 72 C 8 48, 12 31, 21 21"
            fill="none"
            stroke="#231F20"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="relative z-10">
          <div className="pb-4 mb-5 border-b border-[#E5E7EB] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#76383B]" />
              <h2 className="font-editorial text-[20px] font-bold text-[#231F20]">資訊錯誤回報</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5F66] hover:bg-[#F3F4F6] hover:text-[#231F20] transition-colors"
              aria-label="關閉回報視窗"
            >
              <X className="w-[30px] h-[30px]" />
            </button>
          </div>

          <div>
            {submitted ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-[50px] h-[50px] text-[#5A7299] mx-auto" />
                <h3 className="font-semibold text-[25px] text-[#231F20]">感謝你的回報！</h3>
                <p className="text-[0px] text-[#5B5F66] leading-relaxed">
                  我們已記錄這筆咖啡廳資訊更新建議，這將幫助更多台北與全台的遊牧夥伴。
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-5 py-2 rounded-lg bg-[#2B3648] text-white text-[18px] font-semibold hover:bg-[#1E2736] transition-colors"
                >
                  返回頁面
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[18px] font-semibold text-[#5B5F66] mb-1">
                    咖啡廳名稱（選填）
                  </label>
                  <input
                    type="text"
                    value={cafeName}
                    onChange={(e) => setCafeName(e.target.value)}
                    placeholder="例如：思沐咖啡 ThinkThough Coffee"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#CFD4DC] text-[16px] focus:outline-none focus:border-[#76383B]"
                  />
                </div>

                <div>
                  <label className="block text-[18px] font-semibold text-[#5B5F66] mb-1">
                    問題類型
                  </label>
                  <div className="relative">
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full appearance-none pl-3 pr-10 py-2 rounded-lg bg-white border border-[#CFD4DC] text-[16px] focus:outline-none focus:border-[#76383B]"
                    >
                      {ISSUE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B5F66]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[18px] font-semibold text-[#5B5F66] mb-1">
                    詳細說明
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="請告訴我們哪裡需要修正或補充（例如：平日改為限時 3 小時、週二公休…）"
                    className="w-full resize-none px-3 py-2 rounded-lg bg-white border border-[#CFD4DC] text-[16px] focus:outline-none focus:border-[#76383B]"
                  />
                </div>

                <div className="pt-1 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-lg text-[16px] font-medium text-[#5B5F66] hover:bg-[#ECEEEF]"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#76383B] hover:bg-[#5E2B2E] text-white text-[16px] font-semibold transition-colors"
                  >
                    送出回報
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Crying Bear peeking at the bottom-left corner, lightly overlapping the frame */}
        <img
          src={CRYING_BEAR_IMAGE}
          alt="哭哭熊插畫"
          referrerPolicy="no-referrer"
          className="pointer-events-none select-none absolute -left-4 -bottom-4 sm:-left-6 sm:-bottom-5 z-20 w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_4px_8px_rgba(35,31,32,0.14)]"
        />
      </div>
    </div>
  );
}
