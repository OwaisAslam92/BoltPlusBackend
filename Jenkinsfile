pipeline {
    agent any
    environment {
        SHORTHASH = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
        APP_ENV = ""
    }
    stages {
        stage('Get Env') {
            steps {
                script {
                    def BRANCH = env.BRANCH_NAME
                    // Conditional assignment based on Git branch for APP_ENV
                    if (BRANCH == 'master') {
                        APP_ENV = 'prod'
                    } else if (BRANCH == 'staging') {
                        APP_ENV = 'staging'
                    } else {
                        echo "Unsupported branch: ${BRANCH}"
                        error("Unsupported branch: ${BRANCH}")
                    }
                }
            }
        }

        stage("Prepare AWS env") {
            steps {
                catchError(buildResult: 'FAILURE') {
                    sh "docker system prune -f"
                    sh "aws ecr get-login-password --region ap-southeast-1 | docker login --username AWS --password-stdin 298640365990.dkr.ecr.ap-southeast-1.amazonaws.com"
                    sh "aws eks update-kubeconfig --name boltplus-\"$APP_ENV\" --region ap-southeast-1"
                }
            }
        }

        stage("Build & Push") {
            steps {
                catchError(buildResult: 'FAILURE') {
                    sh "docker build --platform=linux/amd64 -t boltplus-api:\"$SHORTHASH\" ."
                    sh "docker tag boltplus-api:\"$SHORTHASH\" 298640365990.dkr.ecr.ap-southeast-1.amazonaws.com/boltplus-api:\"$SHORTHASH\""
                    sh "docker push 298640365990.dkr.ecr.ap-southeast-1.amazonaws.com/boltplus-api:\"$SHORTHASH\""
                }
            }
         }

         stage("Load environment variables") {
            steps {
                script {
                    catchError(buildResult: 'FAILURE') {
                        def configMapName = "bolt-env"
                        // Check if the ConfigMap exists
                        def configMapExists = sh(script: "kubectl get configmap ${configMapName} -o name", returnStatus: true)

                        if (configMapExists == 0) {
                            // ConfigMap exists, so delete it
                            sh "kubectl delete configmap ${configMapName}"
                        } else {
                            echo "ConfigMap ${configMapName} does not exist, skipping deletion."
                        }

                        sh """
                            kubectl create configmap ${configMapName} --from-env-file=/var/lib/jenkins/project/boltplus-api/.env.${APP_ENV}
                            kubectl get configmap ${configMapName} -o yaml > ${configMapName}.yaml
                            kubectl apply -f ${configMapName}.yaml
                        """
                    }
                }
            }
        }

        stage("Deploy") {
            steps {
                catchError(buildResult: 'FAILURE') {
                    sh """
                        cat kubernates/${APP_ENV}/deployment.yaml | sed 's/{{SHORTHASH}}/${SHORTHASH}/' | kubectl apply -f -
                    """
                    sh """
                        cat kubernates/${APP_ENV}/deployment.worker.yaml | sed 's/{{SHORTHASH}}/${SHORTHASH}/' | kubectl apply -f -
                    """
                }
            }
        }

        stage("Notify Slack") {
            steps {
                script {
                    def slackChannel = "#dev-feed"
                    def slackMessage
                    def prettyAppEnv = (APP_ENV == 'prod') ? 'production' : (APP_ENV == 'staging') ? 'staging' : 'Unknown'

                    if (currentBuild.resultIsBetterOrEqualTo('SUCCESS')) {
                        slackMessage = "Bolt+ ${prettyAppEnv} api is successfully deployed.\n${env.BUILD_URL}"
                    } else {
                        slackMessage = "Bolt+ ${prettyAppEnv} api is failed.\n${env.BUILD_URL}"
                    }

                    def attachments = [
                        [
                            text: slackMessage,
                            fallback: slackMessage,
                            color: currentBuild.resultIsBetterOrEqualTo('SUCCESS') ? 'good' : 'danger'
                        ]
                    ]

                    slackSend(channel: slackChannel, attachments: attachments)
                }
            }
        }
    }

    post {
        failure {
            script {
                def attachments = [
                    [
                        text: slackMessage = "Bolt+ ${prettyAppEnv} api deploy is failed.\n${env.BUILD_URL}",
                        fallback: slackMessage = "Bolt+ ${prettyAppEnv} api deploy is failed.\n${env.BUILD_URL}",
                        color: 'danger'
                    ]
                ]
                currentBuild.result = 'FAILURE'
                slackSend(channel: slackChannel, attachments: attachments)
            }
        }
    }
}