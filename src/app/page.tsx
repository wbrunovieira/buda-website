import { Master } from "@/components/master/master";
import { Opening } from "@/components/opening/opening";
import { Place } from "@/components/place/place";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <SiteHeader />
      <main>
        <Opening />
        <Master />
        <Place />
      </main>
    </>
  );
}
