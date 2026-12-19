import apiClient, { UnconfirmedError, NO_RESPONSE_MESSAGE } from "./apiClient";
import { getIdempotencyKey, discardIdempotencyKey } from "./idempotencyKey";

export const submitNames = async (groupId, names, { onRetry } = {}) => {
  const keyPayload = { groupId, names };
  const idempotencyKey = getIdempotencyKey("createMatch", keyPayload);

  try {
    const { data } = await apiClient.post(
      `/api/matches/${groupId}`,
      { names },
      { headers: { "Idempotency-Key": idempotencyKey }, onRetry }
    );

    if (!data.success) {
      // InputNamePage의 switch(error.code) 분기와 맞물리는 에러 형태 유지
      throw {
        code: data.code,
        message: data.message || "알 수 없는 오류",
      };
    }

    discardIdempotencyKey("createMatch", keyPayload);
    return data;
  } catch (error) {
    console.error("❌ 매칭 요청 중 오류 발생:", error);

    // axios 4xx/5xx 응답도 { code, message } 형태로 변환해 던짐
    if (error.response) {
      const data = error.response.data || {};
      throw {
        code: data.code || error.response.status,
        message: data.message || "알 수 없는 오류",
      };
    }
    // 재시도까지 모두 실패한 경우도 같은 형태로 변환 (호출부 switch와 호환)
    // 서버 오류 코드(-100)와 겹치지 않게 별도 코드를 쓴다.
    if (error instanceof UnconfirmedError) {
      throw { code: "NO_RESPONSE", message: NO_RESPONSE_MESSAGE };
    }
    throw error;
  }
};
