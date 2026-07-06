# =============================================================================
# Start script for Vite Module Federation Microfrontends (Windows)
# =============================================================================

Write-Host "1. Building all microfrontends (Required for Vite Federation)..." -ForegroundColor Cyan
npm.cmd run build

Write-Host "`n2. Starting Remote MFEs in the background..." -ForegroundColor Cyan
# On Windows, we must explicitly use npm.cmd with Start-Process
Start-Process npm.cmd -ArgumentList "run", "preview", "-w", "packages/uam_shared" -WindowStyle Minimized
Start-Process npm.cmd -ArgumentList "run", "preview", "-w", "packages/uam_users" -WindowStyle Minimized
Start-Process npm.cmd -ArgumentList "run", "preview", "-w", "packages/uam_profiles" -WindowStyle Minimized
Start-Process npm.cmd -ArgumentList "run", "preview", "-w", "packages/uam_departments" -WindowStyle Minimized
Start-Process npm.cmd -ArgumentList "run", "preview", "-w", "packages/uam_audit" -WindowStyle Minimized

Write-Host "`n3. Starting the Host Shell in the current window (Preview mode)..." -ForegroundColor Green
npm.cmd run preview -w packages/uam_host
