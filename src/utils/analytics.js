import { logEvent } from "firebase/analytics";
import { analytics } from "../firebase/firebase";
import useGroupStore from "../store/groupStore";

// 매칭 퍼널 이벤트 기록 — A/B 실험 구분값(share_variant)을 항상 함께 남긴다.
// 분석은 부가 기능이므로 실패해도 사용자 흐름을 막지 않는다.
export const trackEvent = (name, params = {}) => {
  try {
    if (!analytics) return;
    logEvent(analytics, name, {
      share_variant: useGroupStore.getState().variant,
      ...params,
    });
  } catch (error) {
    console.error("이벤트 기록 실패:", error);
  }
};
