// Fix: Provide content for the main App component.
import React, { useState } from 'react';
import LoginComponent from './components/LoginComponent';
import Dashboard from './components/Dashboard';
import { LoggedInUser, User, ContentSubmission, Notification } from './types';
import { initialUsers } from './data/users';
import { initialSubmissions } from './data/submissions';
import { initialNotifications } from './data/notifications';
import { WastreamIcon } from './components/icons/Icons';


interface LandingPageProps {
  onNavigateToLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-black text-white p-4 sm:p-8">
      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 bg-gray-900/50 rounded-2xl p-8 sm:p-12 shadow-2xl backdrop-blur-sm border border-gray-800">
          {/* Left Section - Text Content */}
          <div className="lg:w-1/2 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start space-x-3 mb-6">
              <WastreamIcon className="h-12 w-12 text-yellow-400" />
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                Wastream TV
              </h1>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-yellow-400 leading-tight mb-4">
              Monétisez votre talent sur Wastream TV.
            </h2>
            <p className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0">
              Bienvenue sur votre espace créateur Wastream TV. C'est ici que vous transformez vos vidéos en revenus. Suivez vos ventes, gérez vos paiements et regardez votre communauté grandir, le tout au même endroit.
            </p>

            {/* Image for Mobile View - Placed just above the button */}
            <div className="lg:hidden w-full max-w-md mx-auto mb-6">
                <img
                    src="https://images.pexels.com/photos/4240505/pexels-photo-4240505.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                    alt="Person holding a camera"
                    className="w-full h-auto object-cover rounded-[20px] shadow-lg"
                />
            </div>

            <button
              onClick={onNavigateToLogin}
              className="group relative w-full max-w-sm mx-auto lg:w-auto lg:max-w-none lg:mx-0 flex items-center justify-center py-3 px-8 border border-transparent text-base sm:text-lg font-semibold rounded-lg text-gray-900 bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 transition-all duration-300 transform hover:scale-105"
            >
              Se connecter à mon espace
              <span className="ms-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
            </button>
          </div>

          {/* Right Section - Image for Desktop */}
          <div className="hidden lg:block lg:w-1/2 w-full max-w-md lg:max-w-none mt-8 lg:mt-0">
            <img
              src="https://images.pexels.com/photos/4240505/pexels-photo-4240505.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
              alt="Person holding a camera"
              className="w-full h-auto object-cover rounded-[20px] shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [loggedInUser, setLoggedInUser] = useState<LoggedInUser | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [submissions, setSubmissions] = useState<ContentSubmission[]>(initialSubmissions);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [view, setView] = useState<'landing' | 'login'>('landing');

  const handleLogin = async (email: string, password: string): Promise<boolean> => {
    // Simulate network delay for a more realistic login experience
    await new Promise(resolve => setTimeout(resolve, 500));

    // --- START OF MOCK IMPLEMENTATION ---
    // IMPORTANT: This is a mock login for demonstration purposes.
    // The reason your login was failing is because this code does not communicate
    // with your Firebase backend. You need to replace this static check
    // with a call to Firebase Authentication.
    //
    // Example using Firebase Auth (you'll need to install and configure Firebase):
    //
    // import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
    //
    // try {
    //   // You would initialize Firebase elsewhere in your app
    //   const auth = getAuth(); 
    //   const userCredential = await signInWithEmailAndPassword(auth, email, password);
    //   const firebaseUser = userCredential.user;
    //
    //   // After successful Firebase login, find the corresponding user profile 
    //   // from your database (e.g., Firestore). For this demo, we find it in the static `users` array.
    //   const user = users.find(u => u.email.toLowerCase() === firebaseUser.email?.toLowerCase());
    //   if (user) {
    //     setLoggedInUser({ id: user.id, email: user.email, role: user.role });
    //     return true;
    //   }
    //   return false; // User authenticated but not found in our user list
    // } catch (error) {
    //   console.error("Firebase login error:", error);
    //   return false;
    // }
    
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
    if (user) {
      setLoggedInUser({ id: user.id, email: user.email, role: user.role });
      return true;
    }
    return false;
    // --- END OF MOCK IMPLEMENTATION ---
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setView('landing');
  };
  
  const handleUpdateUsers = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
  };
  
  const handleUpdateSubmissions = (updatedSubmissions: ContentSubmission[]) => {
    setSubmissions(updatedSubmissions);
  };

  const handleUpdateNotifications = (updatedNotifications: Notification[]) => {
    setNotifications(updatedNotifications);
  };

  const currentUser = users.find(u => u.id === loggedInUser?.id);

  return (
    <>
      {(!loggedInUser || !currentUser) ? (
        view === 'landing' ? (
            <LandingPage onNavigateToLogin={() => setView('login')} />
        ) : (
            <LoginComponent onLogin={handleLogin} />
        )
      ) : (
        <Dashboard 
          user={currentUser} 
          users={users}
          submissions={submissions}
          notifications={notifications}
          onUpdateUsers={handleUpdateUsers}
          onUpdateSubmissions={handleUpdateSubmissions}
          onUpdateNotifications={handleUpdateNotifications}
          onLogout={handleLogout} 
        />
      )}
    </>
  );
};

export default App;
