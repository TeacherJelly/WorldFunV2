@echo off
cd /d "%~dp0"

echo Looking for portable Node.js in "%~dp0nodejs"...
set "NODE_DIR=%~dp0nodejs"

if not exist "%NODE_DIR%\npm.cmd" (
    echo [ERROR] Could not find portable Node.js at "%NODE_DIR%".
    echo Please make sure the "nodejs" folder is in the same folder as this batch file
    echo and directly contains node.exe and npm.cmd.
    pause
    exit /b 1
)

echo Found Node.js! Adding to temporary PATH...
set "PATH=%NODE_DIR%;%PATH%"

echo.
node -v
call npm -v

echo.
echo Running: npm install -d gh-pages --save-dev --legacy-peer-deps
call npm install -d gh-pages --save-dev --legacy-peer-deps
if not errorlevel 1 goto :run_dev

echo.
echo [WARNING] First install failed. Running fallback install...
echo Running: npm install --legacy-peer-deps
call npm install --legacy-peer-deps
if errorlevel 1 goto :install_failed

:run_dev
echo.
echo Installation succeeded! Starting Vite dev server...
echo Running: npm run dev
call npm run dev
pause
exit /b 0

:install_failed
echo.
echo [ERROR] Both installation commands failed. Please review the errors above.
pause
exit /b 1