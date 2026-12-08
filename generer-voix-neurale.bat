@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   Azuria - Generation de la voix neurale francaise
echo   (fr-FR-DeniseNeural - 481 clips mots, astuces, regles)
echo ========================================================
python scripts\generate_audio.py
if errorlevel 1 (
  echo.
  echo [ERREUR] Echec de generation audio. Verifie ta connexion Internet et python/edge-tts.
  pause
  exit /b 1
)
echo.
echo Reconstruction de Azuria.html, OrthoMonde.html, index.html et Android www...
python scripts\build_app.py
if errorlevel 1 (
  echo [ERREUR] Echec du build HTML.
  pause
  exit /b 1
)
echo.
echo [OK] Voix neurale installee et application reconstruite !
pause
