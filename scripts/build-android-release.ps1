param(
    [string]$KeystorePath = 'D:\MNU-AppStudio-Signing\english-crossword\english-crossword-upload-v2.jks'
)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$signingNames = @('MNU_ANDROID_KEYSTORE_PATH', 'MNU_ANDROID_KEYSTORE_PASSWORD', 'MNU_ANDROID_KEY_ALIAS', 'MNU_ANDROID_KEY_PASSWORD')
$previousValues = @{}
foreach ($signingName in $signingNames) { $previousValues[$signingName] = [Environment]::GetEnvironmentVariable($signingName, 'Process') }
function Read-LocalSecret([string]$Prompt) {
    $secureValue = Read-Host $Prompt -AsSecureString
    $secretPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureValue)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($secretPointer) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($secretPointer); $secureValue.Dispose() }
}
try {
    if (-not (Test-Path -LiteralPath $KeystorePath -PathType Leaf)) { throw 'Keystore file not found.' }
    $env:MNU_ANDROID_KEYSTORE_PATH = $KeystorePath
    $env:MNU_ANDROID_KEYSTORE_PASSWORD = Read-LocalSecret 'Keystore password (hidden)'
    & "$env:JAVA_HOME\bin\keytool.exe" -list -keystore $KeystorePath -storepass:env MNU_ANDROID_KEYSTORE_PASSWORD
    if ($LASTEXITCODE -ne 0) { throw 'Keystore verification failed.' }
    $env:MNU_ANDROID_KEY_ALIAS = Read-Host 'Key alias shown above'
    $env:MNU_ANDROID_KEY_PASSWORD = Read-LocalSecret 'Key password (hidden; Enter uses keystore password)'
    if ([string]::IsNullOrEmpty($env:MNU_ANDROID_KEY_PASSWORD)) { $env:MNU_ANDROID_KEY_PASSWORD = $env:MNU_ANDROID_KEYSTORE_PASSWORD }
    Push-Location $projectRoot
    try {
        & pnpm.cmd --filter @t-crossword/mobile build
        if ($LASTEXITCODE -ne 0) { throw 'Mobile build failed.' }
        & pnpm.cmd --filter @t-crossword/mobile exec cap sync android
        if ($LASTEXITCODE -ne 0) { throw 'Capacitor sync failed.' }
        Push-Location (Join-Path $projectRoot 'apps/mobile/android')
        try {
            & .\gradlew.bat "-Dorg.gradle.java.home=$env:JAVA_HOME" --no-daemon --console=plain :app:bundleRelease :app:assembleRelease
            if ($LASTEXITCODE -ne 0) { throw 'Release build failed.' }
        } finally { Pop-Location }
        Get-FileHash -Algorithm SHA256 -LiteralPath 'apps/mobile/android/app/build/outputs/bundle/release/app-release.aab', 'apps/mobile/android/app/build/outputs/apk/release/app-release.apk'
    } finally { Pop-Location }
} finally {
    foreach ($signingName in $signingNames) { [Environment]::SetEnvironmentVariable($signingName, $previousValues[$signingName], 'Process') }
}
