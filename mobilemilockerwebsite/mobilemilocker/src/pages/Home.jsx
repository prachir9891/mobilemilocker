import LaunchHero from '../components/sections/LaunchHero.jsx'
import AppSuite from '../components/sections/AppSuite.jsx'
import VideoGallery from '../components/sections/VideoGallery.jsx'
import WhyChooseUs from '../components/sections/WhyChooseUs.jsx'
import CaseStudyCards from '../components/sections/CaseStudyCards.jsx'
import BlogCards from '../components/sections/BlogCards.jsx'
import TrustedBrands from '../components/sections/TrustedBrands.jsx'
import FaqSection from '../components/sections/FaqSection.jsx'
import Consultation from '../components/sections/Consultation.jsx'

export default function Home() {
  return (
    <>
      <LaunchHero />
      <AppSuite />
      <VideoGallery />
      <WhyChooseUs />
      <TrustedBrands>
        <CaseStudyCards />
        <BlogCards />
      </TrustedBrands>
      <FaqSection />
      <Consultation />
    </>
  )
}
