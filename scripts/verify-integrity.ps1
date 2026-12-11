# NIGHTBITE Static Integrity & Security Gate Verification Script
param(
  [string]$Root = "C:\Users\lenovo\.gemini\antigravity\scratch\nightbite"
)

$ErrorActionPreference = "Stop"

# 1. Validate all JSON files
$jsonFiles = Get-ChildItem -Path $Root -Recurse -Filter "*.json"
$badJson = @()
foreach ($f in $jsonFiles) {
  try {
    Get-Content $f.FullName -Raw | ConvertFrom-Json | Out-Null
  } catch {
    $badJson += $f.FullName
  }
}

# 2. Verify every app has package.json & tsconfig.json
$apps = Get-ChildItem -Path (Join-Path $Root "apps") -Directory
$missingConfigs = @()
foreach ($app in $apps) {
  if (-not (Test-Path (Join-Path $app.FullName "package.json"))) { $missingConfigs += "$($app.Name)/package.json" }
  if (-not (Test-Path (Join-Path $app.FullName "tsconfig.json"))) { $missingConfigs += "$($app.Name)/tsconfig.json" }
}

# 3. Secret scan (ensure no real .env or private keys exist)
$secretFiles = Get-ChildItem -Path $Root -Recurse -Include ".env", "*.pem", "*.jks", "*.keystore", "service-account*.json" -ErrorAction SilentlyContinue

# 4. Android manifest permission check in app.json
$appJson = Get-Content (Join-Path $Root "apps\mobile\app.json") -Raw | ConvertFrom-Json
$targetSdk = $appJson.expo.plugins[2][1].android.targetSdkVersion
$allowBackup = $appJson.expo.android.allowBackup

"JSON_COUNT=$($jsonFiles.Count) BAD_JSON=$($badJson.Count)"
"MISSING_APP_CONFIGS=$($missingConfigs.Count)"
"COMMITTED_SECRET_FILES=$($secretFiles.Count)"
"ANDROID_TARGET_SDK=$targetSdk ALLOW_BACKUP=$allowBackup"

if ($badJson.Count -gt 0 -or $missingConfigs.Count -gt 0 -or $secretFiles.Count -gt 0) {
  exit 1
}
