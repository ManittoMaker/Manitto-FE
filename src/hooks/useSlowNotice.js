import { useState, useEffect } from "react";

// 요청이 이 시간보다 오래 걸리면 지연 안내 표시 (장애 전환 중 멈춘 것으로 보이지 않도록)
const SLOW_NOTICE_MS = 8000;

// 요청 중(isActive) 상태가 SLOW_NOTICE_MS 이상 이어지면 true
// 사용법: const isSlow = useSlowNotice(isSubmitting);
const useSlowNotice = (isActive) => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    const timer = setTimeout(() => setIsSlow(true), SLOW_NOTICE_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isActive]);

  return isSlow;
};

export default useSlowNotice;
