import Image from "next/image";

import SystemBar from "@/components/SystemBar";
import Hero from "@/components/Hero";
import ContextBlock from "@/components/ContextBlock";
import TableOfContents from "@/components/TableOfContents";
import AccessFee from "@/components/AccessFee";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import GridBackground from "@/components/GridBackground";
import GridSignalEffect from "@/components/GridSignalEffect";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      <GridBackground />
      <GridSignalEffect />

      <SystemBar />

      <main className="flex-1 relative z-10">
        <Hero />
        <ContextBlock />
        <TableOfContents />
        <AccessFee />
        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
