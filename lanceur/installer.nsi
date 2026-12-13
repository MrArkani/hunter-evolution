Unicode true
Name "Hunter Evolution"
OutFile "out/Hunter-Evolution-Installation.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Hunter Evolution"
Icon "out/win-unpacked/icone.ico"
UninstallIcon "out/win-unpacked/icone.ico"
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!define MUI_ICON "out/win-unpacked/icone.ico"
!define MUI_UNICON "out/win-unpacked/icone.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Hunter Evolution.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"
!define CLE "Software\Microsoft\Windows\CurrentVersion\Uninstall\HunterEvolution"
Section
  ; ferme proprement une ancienne installation
  RMDir /r "$INSTDIR\resources"
  SetOutPath "$INSTDIR"
  File /r "out/win-unpacked/*"
  WriteUninstaller "$INSTDIR\Desinstaller.exe"
  CreateShortcut "$DESKTOP\Hunter Evolution.lnk" "$INSTDIR\Hunter Evolution.exe" "" "$INSTDIR\icone.ico"
  CreateShortcut "$SMPROGRAMS\Hunter Evolution.lnk" "$INSTDIR\Hunter Evolution.exe" "" "$INSTDIR\icone.ico"
  WriteRegStr HKCU "${CLE}" "DisplayName" "Hunter Evolution"
  WriteRegStr HKCU "${CLE}" "DisplayIcon" "$INSTDIR\icone.ico"
  WriteRegStr HKCU "${CLE}" "UninstallString" '"$INSTDIR\Desinstaller.exe"'
  ; Demande à Windows d'utiliser la carte graphique performante pour le jeu
  WriteRegStr HKCU "Software\Microsoft\DirectX\UserGpuPreferences" "$INSTDIR\Hunter Evolution.exe" "GpuPreference=2;"
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\Hunter Evolution.lnk"
  Delete "$SMPROGRAMS\Hunter Evolution.lnk"
  DeleteRegKey HKCU "${CLE}"
  DeleteRegValue HKCU "Software\Microsoft\DirectX\UserGpuPreferences" "$INSTDIR\Hunter Evolution.exe"
  RMDir /r "$INSTDIR"
SectionEnd
