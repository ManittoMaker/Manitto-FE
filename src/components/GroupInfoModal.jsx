import { Box, Typography, Button, Modal, CircularProgress } from "@mui/material";
import GroupShareActions from "./GroupShareActions";
import SlowNotice from "./SlowNotice";

// 매칭 직전 확인 모달
// showShareInfo=true (A안): 그룹 이름·비밀번호 안내와 복사/카톡공유 버튼을 함께 보여준다.
// showShareInfo=false (B안): 안내·공유는 매칭 완료 화면으로 옮기고, 여기서는 매칭 확인만 받는다.
const GroupInfoModal = ({
  open,
  onClose,
  leaderName,
  groupName,
  groupPassword,
  participantCount,
  showShareInfo = true,
  onConfirm,
  isSubmitting = false,
  isRetrying = false,
  isSlow = false,
  onNotify,
}) => {
  return (
    <Modal open={open} onClose={isSubmitting ? undefined : onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          p: { xs: 3, sm: 4 },
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
          textAlign: "center",
          // 좁은 화면에서는 좌우 16px 여백을 남기고 꽉 차게
          width: { xs: "calc(100% - 32px)", sm: 420 },
          boxSizing: "border-box",
          boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Typography
          variant="h6"
          gutterBottom
          sx={{ color: "#D81B60", fontWeight: "bold" }}
        >
          📌 {leaderName}님!
        </Typography>

        {showShareInfo ? (
          <>
            <Typography
              sx={{
                color: "#333333",
                fontSize: "1rem",
                fontWeight: "bold",
                mb: 2,
              }}
            >
              이 그룹의 이름은{" "}
              <strong style={{ color: "#FF85A2" }}>{groupName}</strong>이고
              <br />
              비밀번호는{" "}
              <strong style={{ color: "#FF85A2" }}>{groupPassword}</strong>입니다.
            </Typography>

            <GroupShareActions
              leaderName={leaderName}
              groupName={groupName}
              groupPassword={groupPassword}
              onNotify={onNotify}
              placement="modal"
              tone="light"
              sx={{ mb: 2 }}
            />
          </>
        ) : (
          <Typography
            sx={{
              color: "#333333",
              fontSize: "1rem",
              fontWeight: "bold",
              mb: 2,
            }}
          >
            참가자{" "}
            <strong style={{ color: "#FF85A2" }}>{participantCount}명</strong>으로
            <br />
            매칭을 진행할까요?
          </Typography>
        )}

        {/* 매칭은 되돌릴 수 없다는 사실을 실행 직전에 명확히 안내 */}
        <Typography variant="body2" sx={{ color: "#B26500", mb: 1.5 }}>
          ⚠️ 매칭 후에는 참가자를 추가하거나 수정할 수 없어요.
        </Typography>

        <Button
          variant="contained"
          fullWidth
          disabled={isSubmitting}
          sx={{
            height: 44,
            backgroundColor: "#ED4264",
            fontWeight: "bold",
            color: "white",
            "&:hover": { backgroundColor: "#FF85A2" },
            // 다크 테마의 비활성 스타일은 흰 모달에서 보이지 않으므로 같은 색에 투명도만 낮춤
            "&.Mui-disabled": { backgroundColor: "#ED4264", color: "white", opacity: 0.7 },
          }}
          onClick={onConfirm}
        >
          {isSubmitting ? (
            <>
              <CircularProgress size={22} color="inherit" />
              {isRetrying && <Box component="span" sx={{ ml: 1 }}>잠시 기다려주세요</Box>}
            </>
          ) : (
            "매칭 진행"
          )}
        </Button>
        <SlowNotice show={isSlow} color="grey.600" />
      </Box>
    </Modal>
  );
};

export default GroupInfoModal;
