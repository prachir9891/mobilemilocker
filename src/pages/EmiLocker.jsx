import EmiLockerLaunchHero from '../components/sections/EmiLockerLaunchHero.jsx'
import DistributorSection from '../components/sections/DistributorSection.jsx'
import RetailerSection from '../components/sections/RetailerSection.jsx'
import WebPanelsSection from '../components/sections/WebPanelsSection.jsx'
import CustomerSection from '../components/sections/CustomerSection.jsx'
import BusinessWebsiteSection from '../components/sections/BusinessWebsiteSection.jsx'
import AdminSection from '../components/sections/AdminSection.jsx'
import DynamicServiceSection from '../components/sections/DynamicServiceSection.jsx'
import VideoGallery from '../components/sections/VideoGallery.jsx'
import EmiLockerWhyChooseUs from '../components/sections/EmiLockerWhyChooseUs.jsx'
import CaseStudyCards from '../components/sections/CaseStudyCards.jsx'
import BlogCards from '../components/sections/BlogCards.jsx'
import EmiLockerFaqSection from '../components/sections/EmiLockerFaqSection.jsx'
import Consultation from '../components/sections/Consultation.jsx'
import { useSiteData } from '../context/SiteDataContext.jsx'

export default function EmiLocker() {
  const { services } = useSiteData()

  return (
    <>
      <EmiLockerLaunchHero />
      {services.length > 0 ? (
        services.map((service) => (
          <DynamicServiceSection key={service.id || service.slug} slug={service.slug} />
        ))
      ) : (
        <>
          <DistributorSection />
          <RetailerSection />
          <WebPanelsSection />
          <CustomerSection />
          <BusinessWebsiteSection />
          <AdminSection />
        </>
      )}
      <VideoGallery />
      <EmiLockerWhyChooseUs />
      <CaseStudyCards />
      <BlogCards />
      <EmiLockerFaqSection />
      <Consultation />
    </>
  )
}
