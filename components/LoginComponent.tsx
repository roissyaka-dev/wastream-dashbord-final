import React, { useState } from 'react';
import { WastreamIcon, EyeIcon, EyeSlashIcon } from './icons/Icons';

interface LoginComponentProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (email: string, password: string, country: string) => Promise<boolean>;
}

const LoginComponent: React.FC<LoginComponentProps> = ({ onLogin, onRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const success = isRegister ? await onRegister(email, password, country) : await onLogin(email, password);
    if (!success) {
      setError(isRegister ? "Erreur d'inscription." : "Email ou mot de passe incorrect.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black p-4">
      <div className="w-full max-w-md p-6 sm:p-8 space-y-8 bg-gray-900 rounded-2xl shadow-lg">
        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-2 text-yellow-400">
            <WastreamIcon className="h-10 w-10" />
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Wastream TV
            </h1>
          </div>
          <p className="mt-2 text-center text-sm text-gray-400">
            {isRegister ? "Créer un compte partenaire" : "Accès au tableau de bord partenaire"}
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-700 bg-black text-gray-300 placeholder-gray-500 rounded-t-md focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 focus:z-10 sm:text-sm"
                placeholder="Adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            {isRegister && (
                <input
                  id="country"
                  name="country"
                  type="text"
                  autoComplete="country"
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-700 bg-black text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 focus:z-10 sm:text-sm"
                  placeholder="Pays"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
            )}
            <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-700 bg-black text-gray-300 placeholder-gray-500 rounded-b-md focus:outline-none focus:ring-yellow-500 focus:border-yellow-500 focus:z-10 sm:text-sm pr-10"
                  placeholder="Mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                    type="button"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-300"
                    aria-label={isPasswordVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                    {isPasswordVisible ? (
                        <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                        <EyeIcon className="h-5 w-5" />
                    )}
                </button>
              </div>
          </div>
          
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-gray-900 bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Chargement...' : (isRegister ? "S'inscrire" : "Se connecter")}
            </button>
          </div>
          <div className="text-sm text-center">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="font-medium text-yellow-500 hover:text-yellow-400"
            >
              {isRegister ? "Vous avez déjà un compte ? Connectez-vous" : "Vous n'avez pas de compte ? Inscrivez-vous"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginComponent; 
