pipeline {
    agent any

    environment {
        SF_TARGET_ORG = 'sf-target-org'
    }

    stages {
        stage('Lint and Unit Tests') {
            steps {
                bat 'npm ci'
                bat 'npm run lint'
                bat 'npm run test:unit'
            }
        }

        stage('Calculate Delta Changes') {
            steps {
                bat '''
                    if exist "delta-files.txt" del /f /q "delta-files.txt"
                    git rev-parse --verify HEAD~1 >nul 2>&1
                    if %ERRORLEVEL% == 0 (
                        git diff --name-only --diff-filter=ACMR HEAD~1 HEAD -- force-app > "delta-files.txt"
                    ) else (
                        git ls-files -- force-app > "delta-files.txt"
                    )
                    type "delta-files.txt"
                '''
            }
        }

        stage('Authenticate Org') {
            steps {
                withCredentials([string(credentialsId: 'sf-auth-url', variable: 'SF_AUTH_URL')]) {
                    bat '''
                        echo %SF_AUTH_URL% > "auth_url.txt"
                        sf org login sfdx-url --sfdx-url-file "auth_url.txt" --alias %SF_TARGET_ORG% --set-default
                    '''
                }
            }
        }

        stage('Validate Feature Branch') {
            when {
                not { branch 'main' }
            }
            steps {
                bat '''
                    powershell -NoProfile -Command "$ErrorActionPreference = 'Stop'; if (-not (Test-Path 'delta-files.txt') -or (Get-Item 'delta-files.txt').Length -eq 0) { Write-Host 'No force-app changes in delta-files.txt. Skipping validation.'; exit 0 }; Get-Content 'delta-files.txt' | Where-Object { $_ -and ($_ -notmatch '__tests__') } | ForEach-Object { if (Test-Path $_) { Write-Host \"Validating $_\"; sf project deploy start --source-dir \"$_\" --target-org %SF_TARGET_ORG% --dry-run; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } } }"
                '''
            }
        }

        stage('Deploy Delta to Main') {
            when {
                branch 'main'
            }
            steps {
                bat '''
                    powershell -NoProfile -Command "$ErrorActionPreference = 'Stop'; if (-not (Test-Path 'delta-files.txt') -or (Get-Item 'delta-files.txt').Length -eq 0) { Write-Host 'No force-app changes in delta-files.txt. Skipping deploy.'; exit 0 }; Get-Content 'delta-files.txt' | Where-Object { $_ -and ($_ -notmatch '__tests__') } | ForEach-Object { if (Test-Path $_) { Write-Host \"Deploying $_\"; sf project deploy start --source-dir \"$_\" --target-org %SF_TARGET_ORG%; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } } }"
                '''
            }
        }
    }

    post {
        always {
            node {
                bat '''
                    if exist "auth_url.txt" del /f /q "auth_url.txt"
                    if exist "delta-files.txt" del /f /q "delta-files.txt"
                    sf org logout --target-org %SF_TARGET_ORG% --no-prompt >nul 2>&1 || exit /b 0
                '''
            }
        }
    }
}
