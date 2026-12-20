import { CommunityBridge } from "@/components/sections/community-bridge";
import { DebugLogTeaser } from "@/components/sections/debug-log-teaser";
import { FlagshipKeres } from "@/components/sections/flagship-keres";
import { HeroSection } from "@/components/sections/hero-section";
import { HowIWork } from "@/components/sections/how-i-work";
import "@/styles/portfolio.css";

export default function HomePage() {
  return (
    <div className="portfolio">
      <HeroSection />
      <FlagshipKeres />
      <CommunityBridge />
      <HowIWork />
      <DebugLogTeaser />
    </div>
  );
}
