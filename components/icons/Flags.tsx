import React from 'react';

type IconProps = Omit<React.SVGProps<SVGSVGElement>, 'className'> & {
  className?: string;
};

export const FranceFlagIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
        <rect width="1" height="2" fill="#0055A4"/>
        <rect width="1" height="2" x="1" fill="#FFFFFF"/>
        <rect width="1" height="2" x="2" fill="#EF4135"/>
    </svg>
);

export const UsaFlagIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 400" {...props}>
        <path fill="#B31942" d="M0 0h760v40H0zM0 80h760v40H0zM0 160h760v40H0zM0 240h760v40H0zM0 320h760v40H0zM0 370h760v30H0z"/>
        <path fill="#FFFFFF" d="M0 40h760v40H0zM0 120h760v40H0zM0 200h760v40H0zM0 280h760v40H0zM0 360h760v10H0z"/>
        <path fill="#0A3161" d="M0 0h380v280H0z"/>
        <path fill="#FFFFFF" d="M60 40l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM160 40l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM260 40l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM340 40l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM110 90l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM210 90l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM310 90l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM60 140l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM160 140l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM260 140l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM110 190l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM210 190l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM310 190l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM60 240l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM160 240l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30zM260 240l10 30h30l-20 20 10 30-30-20-30 20 10-30-20-20h30z"/>
    </svg>
);

export const PortugalFlagIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
        <rect width="1.2" height="2" fill="#006600"/>
        <rect width="1.8" height="2" x="1.2" fill="#FF0000"/>
        <circle cx="1.2" cy="1" r="0.5" fill="#FFD700" stroke="#000" strokeWidth="0.05"/>
        <circle cx="1.2" cy="1" r="0.4" fill="#FFFFFF"/>
        <path d="M1.2 0.7 L1.2 1.3 M1 1 L1.4 1" stroke="#DA291C" strokeWidth="0.08"/>
        <path d="M1.05 0.8 L1.35 0.8 L1.2 0.65 z M1.05 1.2 L1.35 1.2 L1.2 1.35 z M1 0.9 L1 1.1 L0.9 1 z M1.4 0.9 L1.4 1.1 L1.5 1 z" fill="#003893"/>
    </svg>
);

export const SpainFlagIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" {...props}>
        <rect width="3" height="2" fill="#C60B1E"/>
        <rect width="3" height="1" y="0.5" fill="#FFC400"/>
    </svg>
);

export const SaudiArabiaFlagIcon: React.FC<IconProps> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
        <rect width="900" height="600" fill="#006c35"/>
        <text x="450" y="380" fontFamily="Arial, sans-serif" fontSize="130" fill="#fff" textAnchor="middle">لا إله إلا الله، محمد رسول الله</text>
        <path d="M150 450 H 750 L 730 430 M 750 450 L 730 470" stroke="#fff" strokeWidth="15" fill="none"/>
    </svg>
);