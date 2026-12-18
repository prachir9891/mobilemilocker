import AboutUsLaunchHero from '../components/sections/AboutUsLaunchHero.jsx'
import MissionSection from '../components/sections/MissionSection.jsx'
import VisionSection from '../components/sections/VisionSection.jsx'
import FounderSection from '../components/sections/FounderSection.jsx'
import AboutUsWhyChooseUs from '../components/sections/AboutUsWhyChooseUs.jsx'
import CaseStudyCards from '../components/sections/CaseStudyCards.jsx'
import BlogCards from '../components/sections/BlogCards.jsx'
import AboutUsFaqSection from '../components/sections/AboutUsFaqSection.jsx'
import Consultation from '../components/sections/Consultation.jsx'

export default function AboutUs() {
  return (
    <>
      <AboutUsLaunchHero />
      <MissionSection />
      <VisionSection />
      <FounderSection />
      <AboutUsWhyChooseUs />
      <CaseStudyCards authorLink />
      <BlogCards />
      <AboutUsFaqSection />
      <Consultation />
    </>
  )
}
