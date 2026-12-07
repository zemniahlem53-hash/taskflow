pipeline {
  agent any

  environment {
    DOCKER_USER = 'ahlemzm'
    CREDS = credentials('dockerhub')
  }

  triggers {
    githubPush()
  }

  stages {
    stage('Install') {
      steps {
        dir('backend') {
          sh 'npm ci'
        }
      }
    }

    stage('Test') {
      steps {
        dir('backend') {
          sh 'npm test'
        }
      }
    }

    stage('Build images') {
      steps {
        sh 'docker build -t $DOCKER_USER/taskflow-backend:latest ./backend'
        sh 'docker build -t $DOCKER_USER/taskflow-frontend:latest ./frontend'
      }
    }

    stage('Push') {
      steps {
        sh 'echo $CREDS_PSW | docker login -u $CREDS_USR --password-stdin'
        sh 'docker push $DOCKER_USER/taskflow-backend:latest'
        sh 'docker push $DOCKER_USER/taskflow-frontend:latest'
      }
    }
  }

  post {
    always {
      sh 'docker logout || true'
    }
  }
}