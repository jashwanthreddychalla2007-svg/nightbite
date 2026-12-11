param(
  [switch]$AllPortals,
  [switch]$InstallDepsIfMissing
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

Write-Host "=== NIGHTBITE Localhost Launcher ===" -ForegroundColor DarkYellow

# 1. Verify Node.js
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  if ($InstallDepsIfMissing) {
    Write-Host "Node.js not found. Installing OpenJS.NodeJS.LTS via winget..." -ForegroundColor Yellow
    winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    $env:PATH = "C:\Program Files\nodejs;" + $env:PATH
  } else {
    Write-Error "Node.js 22+ is not installed on PATH. Install from https://nodejs.org or run with -InstallDepsIfMissing."
  }
}

# 2. Verify pnpm
$pnpmCmd = Get-Command pnpm -ErrorAction SilentlyContinue
if (-not $pnpmCmd) {
  Write-Host "Enabling pnpm via corepack..." -ForegroundColor Yellow
  corepack enable
  corepack prepare pnpm@10.6.0 --activate
}

# 3. Ensure .env exists
if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "Created .env from .env.example (sandbox mode)." -ForegroundColor Green
}

# 4. Install dependencies & build shared packages
if (-not (Test-Path "node_modules")) {
  Write-Host "Installing workspace dependencies with pnpm..." -ForegroundColor Cyan
  pnpm install
}

Write-Host "Building shared packages..." -ForegroundColor Cyan
pnpm --filter "./packages/*" build

# 5. Start optional Docker Postgres + API + Worker if Docker is running
$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if ($dockerCmd) {
  try {
    docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
    Write-Host "PostgreSQL started on localhost:5432." -ForegroundColor Green
  } catch {
    Write-Warning "Docker daemon not running; web storefront will run in sandbox fallback mode."
  }
} else {
  Write-Warning "Docker not found; starting web storefront in sandbox fallback mode."
}

# 6. Launch apps
if ($AllPortals) {
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RepoRoot'; pnpm --filter @nightbite/partner dev"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RepoRoot'; pnpm --filter @nightbite/rider dev"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RepoRoot'; pnpm --filter @nightbite/operations dev"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RepoRoot'; pnpm --filter @nightbite/finance dev"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$RepoRoot'; pnpm --filter @nightbite/admin dev"
  Write-Host "Portals starting on ports 3001 (partner), 3002 (rider), 3003 (operations), 3004 (finance), 3005 (admin)." -ForegroundColor Green
}

Write-Host "Starting NIGHTBITE Customer Storefront on http://localhost:3000 ..." -ForegroundColor Green
pnpm --filter @nightbite/web dev
