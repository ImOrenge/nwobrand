import { Button } from "@react-email/components";
import * as React from "react";

interface PrimaryButtonProps {
    href: string;
    label: string;
}

export function PrimaryButton({ href, label }: PrimaryButtonProps) {
    return (
        <Button href={href} style={styles.button}>
            {label}
        </Button>
    );
}

const styles = {
    button: {
        backgroundColor: "rgba(45,107,255,0.95)",
        borderRadius: "12px",
        color: "#ffffff",
        fontSize: "14px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        lineHeight: "1",
        padding: "14px 28px",
        textAlign: "center" as const,
        textDecoration: "none",
        display: "inline-block",
        marginTop: "8px",
        marginBottom: "8px",
        border: "1px solid rgba(45,107,255,0.3)",
    },
};
