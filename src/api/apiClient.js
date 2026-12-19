import axios from "axios";

// 주소 하나에 보내는 시도 한 번의 제한 시간. 서버는 DB를 2초 안에 포기하므로 그보다 길게 둔다.
const ATTEMPT_TIMEOUT_MS = 3000;
// 모든 주소가 실패하면 이만큼 쉬고 다시 시도
const RETRY_INTERVAL_MS = 1500;
// 사용자 동작 하나에 쓰는 전체 시간. 요청은 이 시간 안에 반드시 끝난다.
// 리허설에서 측정한 장애 전환 시간(최대 약 18초)보다 길고, 쓰기 RTO 목표(30초)보다 짧게 둔다.
export const REQUEST_DEADLINE_MS = 25000;
// 서버가 살아 있지만 잠시 처리하지 못한 경우. 다른 주소로 넘기거나 다시 시도한다.
const RETRYABLE_STATUS = [502, 503, 504];

// 앞에서부터 시도할 API 주소 목록 (쉼표로 구분)
const baseUrls = (
  import.meta.env.VITE_API_BASE_URLS ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
)
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

// 마지막으로 성공한 주소를 먼저 시도해, 장애 중에는 첫 요청만 시간 초과를 기다리게 한다.
let preferredUrl = baseUrls[0];

const http = axios.create({ timeout: ATTEMPT_TIMEOUT_MS });

// 사용자 안내 문구. 재시도까지 모두 실패하면 응답 없음, 서버가 500을 돌려주면 서버 오류로 안내한다.
export const NO_RESPONSE_MESSAGE = "서버가 응답하지 않습니다. 잠시 후 다시 시도해주세요.";
export const SERVER_ERROR_MESSAGE = "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";

// 전체 시간 안에 결과를 확인하지 못한 경우. 서버에는 저장됐을 수 있다.
export class UnconfirmedError extends Error {
  constructor(cause) {
    super("요청 결과를 확인하지 못했습니다.");
    this.name = "UnconfirmedError";
    this.code = "ERR_UNCONFIRMED";
    this.cause = cause;
  }
}

const isRetryable = (error) =>
  !error.response || RETRYABLE_STATUS.includes(error.response.status);

const orderedUrls = () => [
  preferredUrl,
  ...baseUrls.filter((url) => url !== preferredUrl),
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 주소 목록을 돌며 보내고, 모두 실패하면 간격을 두고 전체 시간 안에서 다시 보낸다.
// 재시도할 수 없는 응답(400, 404 등)은 axios 오류 그대로 던져 호출부의 기존 처리를 따른다.
// onRetry는 첫 시도가 실패해 다시 시도하기 시작할 때 한 번 호출된다.
const request = async (config) => {
  const { onRetry, ...axiosConfig } = config;
  const deadline = Date.now() + REQUEST_DEADLINE_MS;
  let lastError;
  let retryNotified = false;

  while (true) {
    for (const baseURL of orderedUrls()) {
      // 시도 한 번의 제한 시간은 마감까지 남은 시간을 넘지 않는다.
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new UnconfirmedError(lastError);
      const attemptTimeout = Math.min(ATTEMPT_TIMEOUT_MS, remaining);

      try {
        const response = await http.request({
          ...axiosConfig,
          baseURL,
          // timeout과 AbortSignal을 함께 걸어 어떤 단계에서 멈춰도 끊기게 한다.
          // AbortSignal.timeout이 없는 구형 브라우저에서는 timeout만 쓴다.
          timeout: attemptTimeout,
          signal:
            typeof AbortSignal.timeout === "function"
              ? AbortSignal.timeout(attemptTimeout)
              : undefined,
        });
        preferredUrl = baseURL;
        return response;
      } catch (error) {
        if (!isRetryable(error)) throw error;
        lastError = error;
        if (!retryNotified) {
          retryNotified = true;
          onRetry?.();
        }
      }
    }

    if (Date.now() + RETRY_INTERVAL_MS >= deadline) {
      throw new UnconfirmedError(lastError);
    }
    await sleep(RETRY_INTERVAL_MS);
  }
};

// 모든 API 모듈이 공유하는 요청 함수. axios와 같은 호출 형태를 유지한다.
const apiClient = {
  get: (url, config = {}) => request({ ...config, method: "get", url }),
  post: (url, data, config = {}) =>
    request({ ...config, method: "post", url, data }),
};

export default apiClient;
