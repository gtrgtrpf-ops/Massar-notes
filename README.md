# Compétences Pionniers (APK Android)

Deux écrans : suivi et notation des élèves (index.html), remplissage des fichiers Massar (massar.html).

## Obtenir l'APK avec GitHub (le plus simple, sans PC puissant)
1. Créez un dépôt GitHub (privé conseillé) et envoyez-y tout le contenu de ce dossier.
2. Onglet Actions, workflow « Construire l'APK », bouton Run workflow (il se lance aussi à chaque envoi).
3. Après 5 à 8 minutes, téléchargez l'artefact `competences-pionniers-apk` : il contient `app-debug.apk`.
4. Copiez l'APK sur le téléphone et installez-le (autorisez les sources inconnues).

## Compiler sur PC (Linux ou WSL)
Prérequis : Node 20, Java 17, Android SDK (variable ANDROID_HOME).
    npm install
    npm run apk
L'APK est dans `android/app/build/outputs/apk/debug/app-debug.apk`.

## Notes
- Le fichier APK est en mode debug : suffisant pour un usage personnel. Une publication sur le Play Store demande une signature.
- Les données de suivi restent sur le téléphone. Exportez une sauvegarde JSON (onglet Classe) avant de désinstaller l'application.
