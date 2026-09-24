@echo off
echo ========================================================
echo  Honey Chain - Push Code to GitHub (Yemasri/yemasritadala)
echo ========================================================
echo.
cd /d "d:\SIH"
git status
echo.
echo Pushing branch 'main' to https://github.com/Yemasri/yemasritadala.git...
git push -u origin main
echo.
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Code successfully pushed to https://github.com/Yemasri/yemasritadala!
) else (
    echo [NOTE] If prompted by Git Credential Manager, click 'Sign in with your browser' to authorize.
)
pause
