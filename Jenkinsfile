pipeline {
    agent any

    environment {
        TARGET_ORG_ALIAS = 'sf-target-org'
        AUTH_URL_FILE    = 'auth_url.txt'
        DELTA_FILE       = 'delta-files.txt'
    }

    stages {
        stage('Lint and Unit Tests') {
            steps {
                bat 'npm run lint'
                bat 'npm run test:unit'
            }
        }

        stage('Calculate Delta Changes') {
            steps {
                bat '''
                    if exist "%DELTA_FILE%" del /f /q "%DELTA_FILE%"
                    git rev-parse --verify HEAD~1 >nul 2>&1
                    if %errorlevel%==0 (
                        git diff --name-only --diff-filter=ACMR HEAD~1 HEAD -- force-app > "%DELTA_FILE%"
                    ) else (
                        git ls-files -- force-app > "%DELTA_FILE%"
                    )
                    type "%DELTA_FILE%"
                '''
            }
        }

        stage('Authenticate Org') {
            steps {
                withCredentials([string(credentialsId: 'sf-auth-url', variable: 'SF_AUTH_URL')]) {
                    bat '''
                        > "%AUTH_URL_FILE%" echo %SF_AUTH_URL%
                        sf org login sfdx-url --sfdx-url-file "%AUTH_URL_FILE%" --alias %TARGET_ORG_ALIAS% --set-default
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
                    for /f "usebackq delims=" %%f in ("%DELTA_FILE%") do (
                        if exist "%%f" (
                            sf project deploy start --source-dir "%%f" --target-org %TARGET_ORG_ALIAS% --dry-run
                        )
                    )
                '''
            }
        }

        stage('Deploy Delta to Main') {
            when {
                branch 'main'
            }
            steps {
                bat '''
                    for /f "usebackq delims=" %%f in ("%DELTA_FILE%") do (
                        if exist "%%f" (
                            sf project deploy start --source-dir "%%f" --target-org %TARGET_ORG_ALIAS%
                        )
                    )
                '''
            }
        }
    }

    post {
        always {
            bat '''
                if exist "%AUTH_URL_FILE%" del /f /q "%AUTH_URL_FILE%"
                if exist "%DELTA_FILE%" del /f /q "%DELTA_FILE%"
                sf org logout --target-org %TARGET_ORG_ALIAS% --no-prompt >nul 2>&1
            '''
        }
    }
}