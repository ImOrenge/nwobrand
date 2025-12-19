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
                기록은 "정보"가 아니라 "구조"다.{"\n"}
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
