import { Hero } from "@/components/home/Hero"
import { About } from "@/components/home/About"
import { Properties } from "@/components/home/Properties"
import { Process } from "@/components/home/Process"
import { Services } from "@/components/home/Services"
import { Showreel } from "@/components/home/Showreel"
import { MeetSara } from "@/components/home/MeetSara"
import { Faq } from "@/components/home/Faq"
import { Insights } from "@/components/home/Insights"
import { Cta } from "@/components/home/Cta"

export default function Page() {
  return (
    <>
      <Hero />
      <MeetSara />
      <Services />
      <About />
      <Properties />
      <Process />
      <Showreel />
      {/* Testimonials hidden until real, consented ones replace the placeholders
          in lib/site-data.ts (RECO: no false or misleading advertising). */}
      <Faq />
      <Insights />
      <Cta />
    </>
  )
}
