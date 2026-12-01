import { useState } from 'react';
import RecruiterAgreements from './components/agreement/RecruiterAgreements';
import StudentAgreements from './components/agreement/StudentAgreements';
import LoginPage from './components/auth/LoginPage';
import JobBoard from './components/jobs/JobBoard';
import MessagesPage from './components/messages/MessagesPage';
import GuideReaderModal from './components/layout/GuideReaderModal';
import Navbar from './components/layout/Navbar';
import NavigationDrawer from './components/layout/NavigationDrawer';
import ToastContainer from './components/layout/ToastContainer';
import GuidedTour from './components/onboarding/GuidedTour';
import Onboarding from './components/onboarding/Onboarding';
import ProfilePage from './components/profile/ProfilePage';
import Applicants from './components/recruiter/Applicants';
import Dashboard from './components/recruiter/Dashboard';
import MyJobs from './components/recruiter/MyJobs';
import ReputationHub from './components/reputation/ReputationHub';
import ScamScanner from './components/scam/ScamScanner';
import ScheduleBalancer from './components/schedule/ScheduleBalancer';
import SettingsPage from './components/settings/SettingsPage';
import { useApp } from './context/AppContext';
import type { Guide } from './data/guides';

function Workspace() {
  const { session, activeTab, tourOpen } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [guide, setGuide] = useState<Guide | null>(null);
  if (!session) return null;
  const isStudent = session.role === 'student';

  return (
    <>
      <Navbar onOpenDrawer={() => setDrawerOpen(true)} />
      <main className="print-reset mx-auto max-w-[1128px] px-4 py-6">
        {isStudent ? (
          <>
            {activeTab === 'jobs' && <JobBoard onOpenGuide={setGuide} />}
            {activeTab === 'scam' && <ScamScanner />}
            {activeTab === 'agreement' && <StudentAgreements />}
            {activeTab === 'schedule' && <ScheduleBalancer />}
          </>
        ) : (
          <>
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'myjobs' && <MyJobs />}
            {activeTab === 'applicants' && <Applicants />}
            {activeTab === 'agreement' && <RecruiterAgreements />}
          </>
        )}
        {activeTab === 'messages' && <MessagesPage />}
        {activeTab === 'reputation' && <ReputationHub />}
        {activeTab === 'profile' && <ProfilePage />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>

      {drawerOpen && <NavigationDrawer onClose={() => setDrawerOpen(false)} onOpenGuide={setGuide} />}
      {guide && <GuideReaderModal guide={guide} onClose={() => setGuide(null)} />}
      {!session.onboarded && !tourOpen && <Onboarding />}
      {tourOpen && <GuidedTour />}
    </>
  );
}

export default function App() {
  const { session } = useApp();

  return (
    <>
      {session === undefined ? (
        <p className="p-10 text-center text-sm text-muted">Đang tải...</p>
      ) : session === null ? (
        <LoginPage />
      ) : (
        // key: đổi tài khoản thì dựng lại toàn bộ để không còn trạng thái của người trước.
        <Workspace key={session.accountId} />
      )}
      <ToastContainer />
    </>
  );
}
