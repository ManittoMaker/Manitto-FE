import apiClient, {
  UnconfirmedError,
  NO_RESPONSE_MESSAGE,
  SERVER_ERROR_MESSAGE,
} from "./apiClient";

// 개인 결과 조회 실패 코드별 안내 문구 (ManittoMaker/Manitto-FE#1, Manitto-BE#55)
const ERROR_MESSAGES = {
  // 이름·비밀번호 문제가 아니라, 링크의 그룹에 아직 매칭 결과가 없는 경우
  [-301]:
    "아직 매칭이 진행되지 않은 그룹입니다. 리더에게 매칭이 끝났는지 확인해 주세요.",
  [-306]:
    "이 그룹에 해당 이름으로 등록된 참여자가 없습니다. 리더가 등록한 이름과 같은지 확인해 주세요.",
  [-307]: "비밀번호가 다릅니다. 리더에게 받은 내 비밀번호를 입력해 주세요.",
};

// 위에 없는 코드로 조회가 실패했을 때의 대비용 문구
const MISMATCH_MESSAGE = "이름 또는 비밀번호를 다시 확인해주세요.";

export const fetchUserMatch = async (groupId, name, password, { onRetry } = {}) => {
  try {
    const response = await apiClient.get(
      `/api/matches/${groupId}/result/user/${encodeURIComponent(name)}`,
      {
        params: { password },
        onRetry,
      }
    );

    return response.data;
  } catch (error) {
    console.error("API 호출 중 오류 발생:", error);

    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (ERROR_MESSAGES[code]) {
      return { success: false, code, message: ERROR_MESSAGES[code] };
    }

    // 406(조회 실패)·401(비밀번호 불일치)인데 위에 없는 코드면 입력값 확인을 안내
    if (status === 406 || status === 401) {
      return { success: false, code, message: MISMATCH_MESSAGE };
    }

    // 재시도 소진은 응답 없음, 500은 서버 오류로 다른 화면과 같은 문구 사용
    if (error instanceof UnconfirmedError) {
      return { success: false, message: NO_RESPONSE_MESSAGE };
    }
    if (status === 500) {
      return { success: false, message: SERVER_ERROR_MESSAGE };
    }

    return {
      success: false,
      message: "알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
    };
  }
};
