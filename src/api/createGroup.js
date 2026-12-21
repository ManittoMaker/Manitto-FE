import apiClient, {
  UnconfirmedError,
  NO_RESPONSE_MESSAGE,
  SERVER_ERROR_MESSAGE,
} from "./apiClient";
import { getIdempotencyKey, discardIdempotencyKey } from "./idempotencyKey";
import useGroupStore from "../store/groupStore";

export const createGroup = async (groupName, leaderName, { onRetry } = {}) => {
  const { setGroupInfo } = useGroupStore.getState();
  const body = { groupName, leaderName };
  const idempotencyKey = getIdempotencyKey("createGroup", body);

  try {
    const { data } = await apiClient.post("/api/groups", body, {
      headers: { "Idempotency-Key": idempotencyKey },
      onRetry,
    });

    if (data.success && data.result) {
      discardIdempotencyKey("createGroup", body);
      const { groupId, groupName, leaderName, password, variant } = data.result;

      setGroupInfo({
        groupId,
        groupName,
        leaderName,
        groupPassword: password,
        // 서버가 A/B를 안 주거나(서버 배포 전) 모르는 값을 주면 기존 화면(A)으로 처리
        variant: variant === "B" ? "B" : "A",
      });
      return groupId;
    }
    throw new Error(`API 오류: ${data.message}`);
  } catch (error) {
    console.error("❌ 그룹 생성 중 오류 발생:", error.message);

    // axios는 4xx/5xx 응답도 여기로 들어오므로 상태코드별 메시지로 변환
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    if (status === 406) throw new Error("그룹이 존재하지 않습니다.");
    if (status === 422) throw new Error(`입력 값 오류: ${serverMessage}`);
    if (status === 500) throw new Error(SERVER_ERROR_MESSAGE);
    if (error instanceof UnconfirmedError) throw new Error(NO_RESPONSE_MESSAGE);
    // 기타 HTTP 에러도 사용자에게 영어 원문 대신 한국어 메시지로 노출
    if (error.response) {
      throw new Error(`API 오류: ${serverMessage || "잠시 후 다시 시도해주세요."}`);
    }
    throw error;
  }
};
