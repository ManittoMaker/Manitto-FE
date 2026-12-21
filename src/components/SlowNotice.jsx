import { Typography } from "@mui/material";

// 요청이 오래 걸릴 때 버튼 아래에 표시하는 지연 안내
const SlowNotice = ({ show }) =>
  show ? (
    <Typography
      variant="caption"
      sx={{ display: "block", mt: 1, color: "text.secondary", textAlign: "center" }}
    >
      연결이 지연되고 있습니다
    </Typography>
  ) : null;

export default SlowNotice;
