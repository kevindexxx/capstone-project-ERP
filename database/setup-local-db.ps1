<#
.SYNOPSIS
  Menyiapkan database PostgreSQL lokal untuk Sevenluck ERP development.

.DESCRIPTION
  - Menerima password akun admin PostgreSQL (default: postgres) lewat parameter,
    environment variable PG_ADMIN_PASSWORD, atau secure prompt.
  - Membuat role aplikasi sevenluck_app (atau mengubah password-nya bila sudah ada).
  - Membuat database sevenluck_erp bila belum ada dan menetapkan ownernya.
  - Menulis/memperbarui DATABASE_URL dan DB_SSL di file .env backend.
  - Tidak menampilkan password di layar dan tidak menyimpan password admin ke file.

.EXAMPLE
  .\database\setup-local-db.ps1

.EXAMPLE
  .\database\setup-local-db.ps1 -PgAdminPassword 'password_admin'

.EXAMPLE
  $env:PG_ADMIN_PASSWORD = 'password_admin'; .\database\setup-local-db.ps1

.EXAMPLE
  .\database\setup-local-db.ps1 -DbUser sevenluck_app -DbPassword 'password_baru'
#>

param(
  [string]$PgHost = '127.0.0.1',
  [int]$PgPort = 5432,
  [string]$PgUser = 'postgres',
  [string]$DbName = 'sevenluck_erp',
  [string]$DbUser = 'sevenluck_app',
  [string]$DbPassword = 'sevenluck_dev_2026',
  [string]$PgAdminPassword,
  [string]$PsqlPath = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
)

$ErrorActionPreference = 'Stop'
$backendRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $backendRoot '.env'
$envExample = Join-Path $backendRoot '.env.example'

if (-not (Test-Path $PsqlPath)) {
  throw "psql tidak ditemukan di: $PsqlPath. Sesuaikan parameter -PsqlPath."
}

if ([string]::IsNullOrWhiteSpace($PgAdminPassword)) {
  if (-not [string]::IsNullOrWhiteSpace($env:PG_ADMIN_PASSWORD)) {
    $PgAdminPassword = $env:PG_ADMIN_PASSWORD
  } else {
    $securePassword = Read-Host -AsSecureString "Password untuk user PostgreSQL '$PgUser'"
    $PgAdminPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
      [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    )
    $securePassword = $null
  }
}

if ([string]::IsNullOrWhiteSpace($PgAdminPassword)) {
  throw 'Password admin tidak boleh kosong.'
}

$adminPassword = $PgAdminPassword

$env:PGPASSWORD = $adminPassword

function Invoke-Psql {
  param(
    [Parameter(Mandatory = $true)][string]$Database,
    [Parameter(Mandatory = $true)][string]$Sql,
    [switch]$TupleOnly
  )

  $modeArgs = if ($TupleOnly) { @('-tAc', $Sql) } else { @('-c', $Sql) }
  $cmdArgs = @('-h', $PgHost, '-p', "$PgPort", '-U', $PgUser, '-d', $Database, '-w', '-v', 'ON_ERROR_STOP=1') + $modeArgs

  & $PsqlPath @cmdArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Perintah psql gagal pada database '$Database' (exit code $LASTEXITCODE)."
  }
}

function Set-EnvValue {
  param(
    [Parameter(Mandatory = $true)][string]$Path,
    [Parameter(Mandatory = $true)][string]$Key,
    [Parameter(Mandatory = $true)][string]$Value
  )

  if (-not (Test-Path $Path)) { throw "File $Path tidak ditemukan." }

  $lines = Get-Content $Path
  $pattern = '^' + [regex]::Escape($Key) + '='
  $found = $false

  $updated = foreach ($line in $lines) {
    if ($line -match $pattern) {
      $found = $true
      "$Key=$Value"
    } else {
      $line
    }
  }

  if (-not $found) { $updated += "$Key=$Value" }
  Set-Content -Path $Path -Value $updated -Encoding UTF8
}

try {
  Write-Host "[setup] Memeriksa/membuat role '$DbUser'..."
  $escapedAppPassword = $DbPassword.Replace("'", "''")
  $roleExists = Invoke-Psql -Database 'postgres' -Sql "SELECT 1 FROM pg_roles WHERE rolname = '$DbUser'" -TupleOnly

  if ($roleExists -eq '1') {
    Invoke-Psql -Database 'postgres' -Sql "ALTER ROLE $DbUser WITH LOGIN PASSWORD '$escapedAppPassword';"
  } else {
    Invoke-Psql -Database 'postgres' -Sql "CREATE ROLE $DbUser LOGIN PASSWORD '$escapedAppPassword';"
  }

  Write-Host "[setup] Memeriksa/membuat database '$DbName'..."
  $dbExists = Invoke-Psql -Database 'postgres' -Sql "SELECT 1 FROM pg_database WHERE datname = '$DbName'" -TupleOnly

  if ($dbExists -ne '1') {
    Invoke-Psql -Database 'postgres' -Sql "CREATE DATABASE $DbName OWNER $DbUser;"
  } else {
    Invoke-Psql -Database 'postgres' -Sql "ALTER DATABASE $DbName OWNER TO $DbUser;"
  }

  Invoke-Psql -Database $DbName -Sql "GRANT ALL ON SCHEMA public TO $DbUser;"

  if (-not (Test-Path $envFile)) {
    Copy-Item -Path $envExample -Destination $envFile
  }

  $escapedUrlPassword = [Uri]::EscapeDataString($DbPassword)
  $databaseUrl = "postgresql://${DbUser}:${escapedUrlPassword}@${PgHost}:${PgPort}/${DbName}"

  Set-EnvValue -Path $envFile -Key 'DATABASE_URL' -Value $databaseUrl
  Set-EnvValue -Path $envFile -Key 'DB_SSL' -Value 'false'

  Write-Host "[setup] DATABASE_URL berhasil ditulis ke .env."
  Write-Host "[setup] Role: $DbUser | Database: $DbName | Host: ${PgHost}:$PgPort"
  Write-Host '[setup] Jalankan berikutnya:'
  Write-Host '  npm run migrate'
  Write-Host '  npm run seed'
}
finally {
  $env:PGPASSWORD = $null
  $adminPassword = $null
  $PgAdminPassword = $null
  [GC]::Collect()
}
