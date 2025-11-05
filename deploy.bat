@echo off
echo ====================================================================
echo Ce script va installer les dependances et deployer vos fonctions...
echo NE FERMEZ PAS cette fenetre.
echo ====================================================================

REM Se deplace dans le bon dossier
cd functions

REM Installe les dependances
echo --- Etape 1/2 : Installation des dependances (npm install)...
call npm install

REM Deploie les fonctions sur le bon projet
echo --- Etape 2/2 : Deploiement sur Firebase...
call firebase deploy --only functions --project wasstream-tv-44805707-36afe

echo ---
echo ---
echo Le deploiement est termine ! Vous pouvez fermer cette fenetre.
pause
