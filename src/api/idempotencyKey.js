// 그룹 생성, 매칭 시작의 멱등 키.
// 같은 사용자 의도(요청 종류와 입력 내용이 같음)에는 같은 키를 써서, 재시도와 다시 누르기가
// 서버에 한 번만 반영되게 한다. 새로고침해도 유지되도록 sessionStorage에 둔다.
const STORAGE_PREFIX = "idempotency-key:";

const storageKey = (kind, payload) =>
  `${STORAGE_PREFIX}${kind}:${JSON.stringify(payload)}`;

const readStorage = (key) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key, value) => {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // 저장소를 쓸 수 없으면 이번 요청 동안만 같은 키를 쓴다.
  }
};

export const getIdempotencyKey = (kind, payload) => {
  const key = storageKey(kind, payload);
  const saved = readStorage(key);
  if (saved) return saved;

  const created = crypto.randomUUID();
  writeStorage(key, created);
  return created;
};

// 성공 응답을 받으면 버린다. 같은 내용으로 다시 누르면 새 요청이 된다.
export const discardIdempotencyKey = (kind, payload) => {
  writeStorage(storageKey(kind, payload), null);
};
