import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { FranceFlagIcon, UsaFlagIcon, PortugalFlagIcon, SpainFlagIcon, SaudiArabiaFlagIcon } from './icons/Flags';
import { ChevronDownIcon, LanguageIcon } from './icons/Icons';

const languages = [
    { code: 'fr', name: 'Français', Icon: FranceFlagIcon },
    { code: 'en', name: 'English', Icon: UsaFlagIcon },
    { code: 'es', name: 'Español', Icon: SpainFlagIcon },
    { code: 'pt', name: 'Português', Icon: PortugalFlagIcon },
    { code: 'ar', name: 'العربية', Icon: SaudiArabiaFlagIcon }
];

const LanguageSwitcher: React.FC = () => {
    const { language, setLanguage, t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedLanguage = languages.find(lang => lang.code === language) || languages[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLanguageChange = (langCode: string) => {
        setLanguage(langCode);
        setIsOpen(false);
    };
    
    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center w-full p-3 rounded-lg text-gray-300 hover:bg-gray-700 group"
            >
                <LanguageIcon className="h-6 w-6 text-gray-400 group-hover:text-yellow-400" />
                <span className="ms-3 flex-1 text-start">{t('languageSwitcher.language')}</span>
                <selectedLanguage.Icon className="h-4 w-6 rounded-sm me-2 object-cover" />
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="absolute bottom-full mb-2 w-full bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10">
                    <ul className="py-1">
                        {languages.map(lang => (
                            <li key={lang.code}>
                                <button
                                    onClick={() => handleLanguageChange(lang.code)}
                                    className="w-full text-start flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"
                                >
                                    <lang.Icon className="h-4 w-6 rounded-sm me-3 flex-shrink-0 object-cover" />
                                    <span>{lang.name}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default LanguageSwitcher;