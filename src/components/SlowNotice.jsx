import { Typography } from "@mui/material";

// 요청이 오래 걸릴 때 버튼 아래에 표시하는 지연 안내
// color: 밝은 배경(모달 등)에서는 어두운 색을 넘겨 대비 확보
const SlowNotice = ({ show, color = "text.secondary" }) =>
  show ? (
    <Typography
      variant="caption"
      sx={{ display: "block", mt: 1, color, textAlign: "center" }}
    >
      연결이 지연되고 있습니다
    </Typography>
  ) : null;

export default SlowNotice;
