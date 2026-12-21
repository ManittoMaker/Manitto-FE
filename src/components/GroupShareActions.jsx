import { Button, Stack } from "@mui/material";
import { shareOrCopy } from "../utils/share";
import { trackEvent } from "../utils/analytics";

// 배경 톤별 "복사하기" 버튼 스타일 — light: 흰 모달 위, dark: 다크 테마 페이지 위
const copyButtonStyles = {
  light: {
    color: "#D81B60",
    borderColor: "#D81B60",
    backgroundColor: "white",
    "&:hover": { backgroundColor: "#FFEAF0", borderColor: "#D81B60" },
  },
  dark: {
    color: "primary.light",
    borderColor: "primary.light",
    "&:hover": {
      borderColor: "primary.light",
      backgroundColor: "rgba(255, 133, 162, 0.08)",
    },
  },
};

// 리더가 그룹 이름·비밀번호를 자기 자신에게 저장해 두는 버튼 묶음 (복사하기 / 카톡공유)
// A안은 매칭 확인 모달, B안은 매칭 완료 화면에서 같은 버튼을 쓴다.
// placement: 이벤트 기록용 위치 구분값 ("modal" | "result")
const GroupShareActions = ({
  leaderName,
  groupName,
  groupPassword,
  onNotify,
  placement,
  tone = "light",
  sx,
}) => {
  const handleCopy = async () => {
    const text = `${leaderName}님!!\n이 그룹의 이름은 "${groupName}"이고 비밀번호는 "${groupPassword}"입니다! 저장하고 가세요!`;
    try {
      const outcome = await shareOrCopy(text);
      if (outcome === "cancelled") return; // 공유 시트를 닫은 경우는 기록하지 않음
      trackEvent("group_info_share", { method: "copy", placement });
      if (outcome === "copied") {
        onNotify?.("클립보드에 복사되었습니다!", "success");
      }
    } catch (error) {
      console.error("복사 실패:", error);
      onNotify?.("복사에 실패했습니다. 화면을 캡처해주세요.", "error");
    }
  };

  const handleKakaoShare = () => {
    if (!window.Kakao || !window.Kakao.isInitialized()) {
      onNotify?.("카카오톡 공유를 사용할 수 없습니다. 복사하기를 이용해주세요.", "warning");
      return;
    }
    try {
      // Kakao.Link는 deprecated — 신규 SDK의 Kakao.Share를 우선 사용
      const shareApi = window.Kakao.Share ?? window.Kakao.Link;
      shareApi.sendDefault({
        objectType: "feed",
        content: {
          title: `📢 ${leaderName}님이 만든 그룹 "${groupName}"의 비밀번호! 🔑`,
          description: `비밀번호는 "${groupPassword}"입니다.\n매칭 후 결과를 확인해보세요!`,
          imageUrl: "https://manittomaker.com/dog_white.JPG",
          link: {
            mobileWebUrl: `https://manittomaker.com/checkResults`,
            webUrl: `https://manittomaker.com/checkResults`,
          },
        },
        buttons: [
          {
            title: "결과 보기",
            link: {
              mobileWebUrl: `https://manittomaker.com/checkResults`,
              webUrl: `https://manittomaker.com/checkResults`,
            },
          },
        ],
      });
      trackEvent("group_info_share", { method: "kakao", placement });
    } catch (error) {
      // 팝업 차단·파라미터 오류 등으로 공유 창이 열리지 못한 경우
      console.error("카카오톡 공유 실패:", error);
      onNotify?.("카카오톡 공유에 실패했습니다. 복사하기를 이용해주세요.", "error");
    }
  };

  return (
    <Stack direction="row" spacing={1.5} justifyContent="center" sx={sx}>
      <Button
        variant="outlined"
        sx={{ flex: 1, maxWidth: 140, ...copyButtonStyles[tone] }}
        onClick={handleCopy}
      >
        복사하기
      </Button>

      <Button
        variant="contained"
        sx={{
          flex: 1,
          maxWidth: 140,
          backgroundColor: "#FFD700",
          color: "black",
          "&:hover": { backgroundColor: "#FFC107" },
          whiteSpace: "nowrap",
        }}
        onClick={handleKakaoShare}
      >
        <img
          src="/talkkakao.png"
          alt=""
          style={{ width: "20px", height: "20px", marginRight: "6px" }}
        />
        카톡공유
      </Button>
    </Stack>
  );
};

export default GroupShareActions;
