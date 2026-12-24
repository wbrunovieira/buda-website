import type { Metadata } from "next";
import { Gallery } from "@/components/gallery/gallery";
import { Graduation } from "@/components/graduation/graduation";
import { Master } from "@/components/master/master";
import { Opening } from "@/components/opening/opening";
import { Place } from "@/components/place/place";
import { SectionNav } from "@/components/section-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Team } from "@/components/team/team";
import { Turmas } from "@/components/turmas/turmas";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <SiteHeader />
      <main>
        <Opening />
        <Master />
        <Turmas />
        <Graduation />
        <Gallery />
        <Team />
        <Place />
      </main>
      <SiteFooter />
      <SectionNav />
    </>
  );
}
