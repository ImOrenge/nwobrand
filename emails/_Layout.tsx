import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Preview,
    Section,
} from "@react-email/components";
import * as React from "react";

interface LayoutProps {
    preview?: string;
    title: string;
    children: React.ReactNode;
}

export function Layout({ preview, title, children }: LayoutProps) {
    return (
        <Html>
            <Head />
            {preview && <Preview>{preview}</Preview>}
            <Body style={styles.body}>
                <Container style={styles.container}>
                    <Section style={styles.header}>
                        <Heading style={styles.heading}>{title}</Heading>
                    </Section>
                    <Section style={styles.content}>{children}</Section>
                    <Section style={styles.footer}>
                        <p style={styles.footerText}>NWOS Archive System</p>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

const styles = {
    body: {
        backgroundColor: "#0a0e1a",
        fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        margin: 0,
        padding: 0,
    },
    container: {
        backgroundColor: "#111827",
        margin: "0 auto",
        padding: "20px",
        maxWidth: "600px",
        border: "1px solid rgba(45,107,255,0.15)",
        borderRadius: "16px",
    },
    header: {
        borderBottom: "1px solid rgba(45,107,255,0.22)",
        paddingBottom: "16px",
        marginBottom: "24px",
    },
    heading: {
        color: "rgba(234,240,255,0.95)",
        fontSize: "18px",
        fontWeight: 800,
        letterSpacing: "0.12em",
        margin: "0",
        textTransform: "uppercase" as const,
    },
    content: {
        padding: "0",
    },
    footer: {
        borderTop: "1px solid rgba(45,107,255,0.15)",
        marginTop: "32px",
        paddingTop: "16px",
    },
    footerText: {
        color: "rgba(170,205,255,0.5)",
        fontSize: "11px",
        letterSpacing: "0.08em",
        margin: "0",
        textAlign: "center" as const,
    },
};
