import { create } from "zustand";
import { persist } from "zustand/middleware";

const useGroupStore = create(
  persist(
    (set) => ({
      groupId: "",
      groupName: "",
      leaderName: "",
      groupPassword: "",
      // 카톡공유·비밀번호 안내 위치 A/B 실험 구분값 — 서버가 그룹 생성 시 정해서 내려준다.
      // "A": 매칭 확인 모달(기존) / "B": 매칭 완료 화면. 값이 없으면 기존 화면(A) 그대로.
      variant: "A",
      matches: [],
      // 그룹별 공유 완료 상태 — { [groupId]: { [giver]: true } }
      // 새로고침해도 "누구에게 보냈는지" 체크 표시가 유지되도록 persist에 포함
      sentStatusByGroup: {},
      // variant는 그룹마다 다시 정해지므로 생략 시 반드시 "A"로 초기화 (이전 그룹 값이 남지 않게)
      setGroupInfo: ({ groupId, groupName, leaderName, groupPassword, variant = "A" }) =>
        set({ groupId, groupName, leaderName, groupPassword, variant }),
      setMatches: (matches) => set({ matches }),
      markSent: (groupId, giver) =>
        set((state) => ({
          sentStatusByGroup: {
            ...state.sentStatusByGroup,
            [groupId]: { ...state.sentStatusByGroup[groupId], [giver]: true },
          },
        })),
    }),
    {
      name: "group-storage",
    }
  )
);

export default useGroupStore;
