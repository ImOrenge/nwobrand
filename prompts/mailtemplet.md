1) 로그 공개 템플릿 (OPEN LOG)
// emails/LogPublished.tsx
import { Text } from "@react-email/components";
import { Layout } from "./_Layout";
import { PrimaryButton } from "./_Button";

export default function LogPublished({
  logTitle = "Untitled",
  previewLine = "신호가 추가되었습니다.",
  ctaUrl = "https://nwos.kr/logs",
}: {
  logTitle?: string;
  previewLine?: string;
  ctaUrl?: string;
}) {
  return (
    <Layout preview={`NWOS: ${logTitle}`} title="LOG PUBLISHED">
      <Text style={s.lead}>{previewLine}</Text>

      <Text style={s.itemLabel}>TITLE</Text>
      <Text style={s.itemValue}>{logTitle}</Text>

      <Text style={s.block}>
        이 메일은 설득이 아니다.{"\n"}
        기록은 “정보”가 아니라 “구조”다.{"\n"}
        읽을지 말지는 수신자의 선택이다.
      </Text>

      <PrimaryButton href={ctaUrl} label="OPEN LOG" />

      <Text style={s.note}>
        링크가 열리지 않으면 주소를 복사해 접속하세요:{" "}
        <span style={s.mono}>{ctaUrl}</span>
      </Text>
    </Layout>
  );
}

const s: any = {
  lead: { margin: "0 0 14px", fontSize: "14px", lineHeight: "1.7", color: "rgba(234,240,255,0.92)" },
  itemLabel: { margin: "0 0 4px", fontSize: "11px", letterSpacing: "0.14em", color: "rgba(170,205,255,0.6)" },
  itemValue: { margin: "0 0 12px", fontSize: "15px", fontWeight: 700, color: "rgba(234,240,255,0.95)" },
  block: {
    margin: "0 0 16px",
    padding: "12px",
    borderRadius: "12px",
    backgroundColor: "rgba(45,107,255,0.08)",
    border: "1px solid rgba(45,107,255,0.22)",
    fontSize: "13px",
    lineHeight: "1.75",
    color: "rgba(234,240,255,0.86)",
    whiteSpace: "pre-line",
  },
  note: { margin: "14px 0 0", fontSize: "11px", lineHeight: "1.6", color: "rgba(170,205,255,0.6)" },
  mono: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" },
};

2) OTP 템플릿 (차갑고 단정)
// emails/Otp.tsx
import { Text } from "@react-email/components";
import { Layout } from "./_Layout";

export default function Otp({
  code = "482913",
  expiresMin = 10,
  requestIp = "",
}: {
  code?: string;
  expiresMin?: number;
  requestIp?: string;
}) {
  return (
    <Layout preview="NWOS: verification required" title="ACCESS VERIFICATION">
      <Text style={s.lead}>요청이 감지되었습니다. 접근을 확인합니다.</Text>

      <Text style={s.code}>{code}</Text>

      <Text style={s.meta}>유효 시간: {expiresMin}분</Text>
      {requestIp ? <Text style={s.meta}>요청 IP: {requestIp}</Text> : null}
      <Text style={s.warn}>요청하지 않았다면 무시하세요. 응답할 필요 없습니다.</Text>
    </Layout>
  );
}

const s: any = {
  lead: { margin: "0 0 14px", fontSize: "14px", lineHeight: "1.7", color: "rgba(234,240,255,0.92)" },
  code: {
    margin: "0 0 10px",
    padding: "14px",
    borderRadius: "14px",
    border: "1px solid rgba(120,170,255,0.28)",
    backgroundColor: "rgba(6,10,18,0.55)",
    fontSize: "26px",
    letterSpacing: "0.24em",
    fontWeight: 800,
    textAlign: "center",
  },
  meta: { margin: "0 0 6px", fontSize: "12px", color: "rgba(210,225,255,0.72)" },
  warn: { margin: "12px 0 0", fontSize: "12px", lineHeight: "1.7", color: "rgba(170,205,255,0.62)" },
};

3) 전송 코드 예시 (Resend)
(A) 로그 공개 전송
import { Resend } from "resend";
import LogPublished from "@/emails/LogPublished";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLogPublished(to: string, logTitle: string, logUrl: string) {
  return resend.emails.send({
    from: "NWOS Notify <no-reply@notify.nwos.kr>",
    to,
    subject: `NWOS // LOG PUBLISHED — ${logTitle}`,
    react: LogPublished({ logTitle, ctaUrl: logUrl }),
  });
}

(B) OTP 전송
import { Resend } from "resend";
import Otp from "@/emails/Otp";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOtp(to: string, code: string, expiresMin = 10, requestIp = "") {
  return resend.emails.send({
    from: "NWOS Notify <no-reply@notify.nwos.kr>",
    to,
    subject: "NWOS // ACCESS VERIFICATION",
    react: Otp({ code, expiresMin, requestIp }),
  });
}

4) 운영 톤 “고정” 추천값

로그 메일 subject: NWOS // LOG PUBLISHED — {title}

OTP 메일 subject: NWOS // ACCESS VERIFICATION

버튼: OPEN LOG(로그 메일에만, OTP는 버튼 없이 코드만)