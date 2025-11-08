
import React, { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, User as FirebaseUser } from 'firebase/auth';
import LoginComponent from './components/LoginComponent';
import Dashboard from './components/Dashboard';
import { LoggedInUser, User } from './types';
import { WastreamIcon } from './components/icons/Icons';
import { auth, db } from './firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { writeUserData } from './database';

interface LandingPageProps {
  onNavigateToLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToLogin }) => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-black text-white p-4 sm:p-8">
            <div className="container mx-auto">
                <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 bg-gray-900/50 rounded-2xl p-8 sm:p-12 shadow-2xl backdrop-blur-sm border border-gray-800">
                    <div className="lg:w-1/2 text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-start space-x-3 mb-6">
                            <WastreamIcon className="h-12 w-12 text-yellow-400" />
                            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                                Wastream TV
                            </h1>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-yellow-400 leading-tight mb-4">
                            Accédez à votre espace partenaire
                        </h2>
                        <p className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0">
                            Gérez votre contenu, suivez vos revenus et interagissez avec votre communauté.
                        </p>
                        <div className="lg:hidden w-full max-w-md mx-auto mb-6">
                            <img
                                src="/Gemini_Generated_Image_cwn53scwn53scwn5.png"
                                alt="Image de la page d'accueil"
                                className="w-full h-auto object-cover rounded-[20px] shadow-lg"
                            />
                        </div>
                        <button
                            onClick={onNavigateToLogin}
                            className="group relative w-full max-w-sm mx-auto lg:w-auto lg:max-w-none lg:mx-0 flex items-center justify-center py-3 px-8 border border-transparent text-base sm:text-lg font-semibold rounded-lg text-gray-900 bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 transition-all duration-300 transform hover:scale-105"
                        >
                            Se connecter à mon compte
                            <span className="ms-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </button>
                    </div>
                    <div className="hidden lg:block lg:w-1/2 w-full max-w-md lg:max-w-none mt-8 lg:mt-0">
                        <img
                            src="/Gemini_Generated_Image_cwn53scwn53scwn5.png"
                            alt="Image de la page d'accueil"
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
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'landing' | 'login'>('landing');
  const [loading, setLoading] = useState(true);
  const [registrationCountry, setRegistrationCountry] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      try {
        if (firebaseUser) {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            const completeUser: User = {
                id: firebaseUser.uid,
                name: userData.name || firebaseUser.displayName || firebaseUser.email || 'Nouveau Utilisateur',
                email: firebaseUser.email || '',
                country: userData.country || 'Inconnu',
                role: userData.role || 'user',
                status: userData.status || 'active',
                lastLogin: new Date().toLocaleDateString(),
                balance: userData.balance ?? 0,
                contentSales: userData.contentSales ?? [],
                transactions: userData.transactions ?? [],
                salesHistory: userData.salesHistory ?? []
            };
            setCurrentUser(completeUser);
            setLoggedInUser({
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              role: completeUser.role
            });
          } else {
            const defaultUser: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email || 'Nouveau Utilisateur',
              email: firebaseUser.email || '',
              country: registrationCountry || 'Inconnu',
              role: 'user',
              status: 'active',
              lastLogin: new Date().toLocaleDateString(),
              balance: 0,
              contentSales: [],
              transactions: [],
              salesHistory: []
            };
            await setDoc(userDocRef, defaultUser);
            setCurrentUser(defaultUser);
            setLoggedInUser({
              id: firebaseUser.uid,
              email: defaultUser.email,
              role: defaultUser.role
            });
            if (registrationCountry) setRegistrationCountry(null);
          }
        } else {
          setCurrentUser(null);
          setLoggedInUser(null);
        }
      } catch (error) {
        console.error("Error during auth state change:", error);
        setCurrentUser(null);
        setLoggedInUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [registrationCountry]);

  const handleLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (error) { 
      console.error("Firebase login error:", error);
      return false;
    }
  };

  const handleRegister = async (email: string, password: string, country: string): Promise<boolean> => {
    try {
      setRegistrationCountry(country);
      await createUserWithEmailAndPassword(auth, email, password);
      return true;
    } catch (error) {
      console.error("Firebase registration error:", error);
      setRegistrationCountry(null);
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setView('landing');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen bg-black text-white">Loading...</div>;
  }

  return (
    <>
      {(!loggedInUser || !currentUser) ? (
        view === 'landing' ? (
            <LandingPage onNavigateToLogin={() => setView('login')} />
        ) : (
            <LoginComponent onLogin={handleLogin} onRegister={handleRegister} />
        )
      ) : (
        <div className="relative">
            <Dashboard 
              user={currentUser} 
              onLogout={handleLogout} 
            />
        </div>
      )}
    </>
  );
};

export default App;
