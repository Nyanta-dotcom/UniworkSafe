import { useSession } from '../../context/AppContext';
import RecruiterProfileView from './RecruiterProfileView';
import StudentProfileView from './StudentProfileView';

export default function ProfilePage() {
  const { role } = useSession();
  return role === 'student' ? <StudentProfileView /> : <RecruiterProfileView />;
}
