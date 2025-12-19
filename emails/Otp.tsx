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
