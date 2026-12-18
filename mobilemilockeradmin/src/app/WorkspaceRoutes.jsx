import { EmailDelivery } from '../features/admin/EmailDelivery.jsx'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminRecordList } from '../features/admin/AdminRecords.jsx'
import { MediaLibrary } from '../features/admin/MediaLibrary.jsx'
import { AccountProfile } from '../features/account/AccountProfile.jsx'
import { ChangePassword } from '../features/account/ChangePassword.jsx'
import { LoginHistory } from '../features/account/LoginHistory.jsx'
import { ActivityLogs } from '../features/admin/ActivityLogs.jsx'
import { AddAdmin } from '../features/admin/AddAdmin.jsx'
import { AdminList } from '../features/admin/AdminList.jsx'
import { AdminNotFound } from '../features/admin/AdminNotFound.jsx'
import { CaseStudies } from '../features/admin/CaseStudies.jsx'
import { CreateCaseStudy } from '../features/admin/CreateCaseStudy.jsx'
import { CreatePage } from '../features/admin/CreatePage.jsx'
import { FooterMenu } from '../features/admin/FooterMenu.jsx'
import { HeaderMenu } from '../features/admin/HeaderMenu.jsx'
import { Inquiries } from '../features/admin/Inquiries.jsx'
import { PageList } from '../features/admin/PageList.jsx'
import { RolePermissions } from '../features/admin/RolePermissions.jsx'
import { BlogList } from '../features/content/BlogList.jsx'
import { CategoryList } from '../features/content/CategoryList.jsx'
import { CreateBlog } from '../features/content/CreateBlog.jsx'
import { CreateCategory } from '../features/content/CreateCategory.jsx'
import { CreateFaq } from '../features/content/CreateFaq.jsx'
import { CreateTag } from '../features/content/CreateTag.jsx'
import { EditBlog } from '../features/content/EditBlog.jsx'
import { FaqList } from '../features/content/FaqList.jsx'
import { FaqSeo } from '../features/content/FaqSeo.jsx'
import { FaqWorkspace } from '../features/content/FaqWorkspace.jsx'
import { TagList } from '../features/content/TagList.jsx'
import { TagWorkspace } from '../features/content/TagWorkspace.jsx'
import { WebsiteDashboard } from '../features/dashboard/Dashboard.jsx'
import { VisitsReport } from '../features/dashboard/VisitsReport.jsx'
import { PageViewsReport } from '../features/dashboard/PageViewsReport.jsx'
import { WebsiteClicksReport } from '../features/dashboard/WebsiteClicksReport.jsx'
import { SearchImpressionsReport } from '../features/dashboard/SearchImpressionsReport.jsx'
import { SearchClicksReport } from '../features/dashboard/SearchClicksReport.jsx'
import { ActiveDistributors } from '../features/distributors/ActiveDistributors.jsx'
import { AllDistributors } from '../features/distributors/AllDistributors.jsx'
import { CreateDistributor } from '../features/distributors/CreateDistributor.jsx'
import { DeletedDistributors } from '../features/distributors/DeletedDistributors.jsx'
import { DistributorKyc } from '../features/distributors/DistributorKyc.jsx'
import { AppControl } from '../features/operations/AppControl.jsx'
import { CreditCheck } from '../features/operations/CreditCheck.jsx'
import { CreditPackages } from '../features/operations/CreditPackages.jsx'
import { CustomerControls } from '../features/operations/CustomerControls.jsx'
import { CustomerDetails } from '../features/operations/CustomerDetails.jsx'
import { Customers } from '../features/operations/Customers.jsx'
import { Enrollment } from '../features/operations/Enrollment.jsx'
import { ImeiEnrollment } from '../features/operations/ImeiEnrollment.jsx'
import { LockScreenMessage } from '../features/operations/LockScreenMessage.jsx'
import { MobileLock } from '../features/operations/MobileLock.jsx'
import { NetworkControl } from '../features/operations/NetworkControl.jsx'
import { OfflineControls } from '../features/operations/OfflineControls.jsx'
import { PaymentHistory } from '../features/operations/PaymentHistory.jsx'
import { QrOptions } from '../features/operations/QrOptions.jsx'
import { RetailerKyc } from '../features/operations/RetailerKyc.jsx'
import { SimControl } from '../features/operations/SimControl.jsx'
import { TelevisionLocker } from '../features/operations/TelevisionLocker.jsx'
import { Wallpaper } from '../features/operations/Wallpaper.jsx'

export function WorkspaceRoutes() {
  return (
    <Routes>
      {['products', 'services', 'pricing-plans', 'sections', 'clients', 'videos', 'settings', 'notifications', 'seo', 'layouts'].map(key => <Route key={key} path={'/admin/' + key} element={<AdminRecordList moduleKey={key} />} />)}
      <Route path="/admin/media" element={<MediaLibrary />} />
      <Route path="/admin/email" element={<EmailDelivery />} />
      <Route path="/" element={<WebsiteDashboard />} />
      <Route path="/admin/analytics/visits" element={<VisitsReport />} />
      <Route path="/admin/analytics/views" element={<PageViewsReport />} />
      <Route path="/admin/analytics/clicks" element={<WebsiteClicksReport />} />
      <Route
        path="/admin/analytics/search-impressions"
        element={<SearchImpressionsReport />}
      />
      <Route
        path="/admin/analytics/search-clicks"
        element={<SearchClicksReport />}
      />

      <Route path="/account" element={<AccountProfile />} />
      <Route path="/account/change-password" element={<ChangePassword />} />
      <Route path="/account/login-history" element={<LoginHistory />} />

      <Route path="/admin/header-menu" element={<HeaderMenu />} />
      <Route path="/admin/footer-menu" element={<FooterMenu />} />
      <Route path="/admin/pages" element={<PageList />} />
      <Route path="/admin/create-page" element={<CreatePage />} />
      <Route path="/admin/casestudies" element={<CaseStudies />} />
      <Route path="/admin/create-casestudy" element={<CreateCaseStudy />} />
      <Route path="/admin/inquiries" element={<Inquiries />} />
      <Route path="/admin/admin-list" element={<AdminList />} />
      <Route path="/admin/add-admin" element={<AddAdmin />} />
      <Route path="/admin/role-permissions" element={<RolePermissions />} />
      <Route path="/admin/activity-logs" element={<ActivityLogs />} />

      <Route path="/admin/blogs" element={<BlogList />} />
      <Route path="/admin/blogs/create" element={<CreateBlog />} />
      <Route path="/admin/blogs/edit/:blogId" element={<EditBlog />} />
      <Route path="/admin/blog-categories" element={<CategoryList />} />
      <Route
        path="/admin/blog-categories/create"
        element={<CreateCategory />}
      />
      <Route path="/admin/blog-tags" element={<TagWorkspace />}>
        <Route index element={<TagList />} />
        <Route path="create" element={<CreateTag />} />
        <Route path="*" element={<TagList />} />
      </Route>
      <Route path="/admin/faqs" element={<FaqWorkspace />}>
        <Route index element={<FaqList />} />
        <Route path="create" element={<CreateFaq />} />
        <Route path="seo" element={<FaqSeo />} />
        <Route path="*" element={<FaqList />} />
      </Route>

      <Route path="/admin/super-distributers" element={<AllDistributors />} />
      <Route
        path="/admin/create-super-distributer"
        element={<CreateDistributor />}
      />
      <Route
        path="/admin/active-super-distributers"
        element={<ActiveDistributors />}
      />
      <Route
        path="/admin/deleted-super-distributers"
        element={<DeletedDistributors />}
      />
      <Route path="/admin/super-distributer-kyc" element={<DistributorKyc />} />
      <Route path="/admin/super-distributors" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/admin/distributors" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/admin/distributers" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/admin/create-super-distributor" element={<Navigate to="/admin/create-super-distributer" replace />} />
      <Route path="/admin/active-super-distributors" element={<Navigate to="/admin/active-super-distributers" replace />} />
      <Route path="/admin/deleted-super-distributors" element={<Navigate to="/admin/deleted-super-distributers" replace />} />
      <Route path="/admin/super-distributor-kyc" element={<Navigate to="/admin/super-distributer-kyc" replace />} />
      <Route path="/super-distributers" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/super-distributors" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/distributors" element={<Navigate to="/admin/super-distributers" replace />} />
      <Route path="/create-super-distributer" element={<Navigate to="/admin/create-super-distributer" replace />} />
      <Route path="/create-super-distributor" element={<Navigate to="/admin/create-super-distributer" replace />} />
      <Route path="/active-super-distributers" element={<Navigate to="/admin/active-super-distributers" replace />} />
      <Route path="/active-super-distributors" element={<Navigate to="/admin/active-super-distributers" replace />} />
      <Route path="/deleted-super-distributers" element={<Navigate to="/admin/deleted-super-distributers" replace />} />
      <Route path="/deleted-super-distributors" element={<Navigate to="/admin/deleted-super-distributers" replace />} />
      <Route path="/super-distributer-kyc" element={<Navigate to="/admin/super-distributer-kyc" replace />} />
      <Route path="/super-distributor-kyc" element={<Navigate to="/admin/super-distributer-kyc" replace />} />
      <Route path="/admin/:module" element={<AdminNotFound />} />

      <Route path="/customers" element={<Customers />} />
      <Route path="/customers/:id" element={<CustomerDetails />} />
      <Route path="/customers/:id/sim" element={<SimControl />} />
      <Route path="/customers/:id/apps" element={<AppControl />} />
      <Route path="/customers/:id/network" element={<NetworkControl />} />
      <Route path="/customers/:id/message" element={<LockScreenMessage />} />
      <Route path="/customers/:id/offline" element={<OfflineControls />} />
      <Route path="/customers/:id/lock" element={<MobileLock />} />
      <Route path="/customers/:id/wallpaper" element={<Wallpaper />} />
      <Route path="/customers/:id/:mode" element={<CustomerControls />} />
      <Route path="/qr" element={<QrOptions />} />
      <Route path="/enroll/:type" element={<Enrollment />} />
      <Route path="/imei/:type" element={<ImeiEnrollment />} />
      <Route path="/tv" element={<TelevisionLocker />} />
      <Route path="/payments" element={<PaymentHistory />} />
      <Route path="/kyc" element={<RetailerKyc />} />
      <Route path="/cibil" element={<CreditCheck />} />
      <Route path="/credits" element={<CreditPackages />} />
      <Route path="*" element={<WebsiteDashboard />} />
    </Routes>
  )
}
