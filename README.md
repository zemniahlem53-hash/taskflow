# TaskFlow

Application web full-stack de gestion de projets et de tâches (tableau Kanban), avec CI/CD (Jenkins) et supervision (Prometheus, Grafana).

## Fonctionnalités
- Inscription, connexion, déconnexion (JWT)
- Création, modification, suppression de projets
- Tâches avec statut (À faire / En cours / Terminé) et assignation à un membre
- Tableau de bord des projets de l'utilisateur
- Endpoint `/metrics` (requêtes, latence, erreurs)

## Technologies
React (Vite), Node.js / Express, PostgreSQL (Sequelize), JWT, Docker, Docker Compose, Jenkins, Prometheus, Grafana, cAdvisor

## Architecture
- `frontend/` : application React servie par Nginx
- `backend/` : API REST Express
- `monitoring/` : `prometheus.yml` et dashboard Grafana (JSON)
- `jenkins/` : Dockerfile de Jenkins
- `Jenkinsfile` : pipeline CI/CD
- `docker-compose.yml` : orchestration de tous les services

## Lancer le projet
Prérequis : Docker Desktop.

1. Copier `.env.example` en `.env` et adapter les valeurs.
2. Lancer :
```
docker compose pull
docker compose up -d
```

| Service | Adresse |
|---|---|
| Application | http://localhost:3000 |
| API | http://localhost:5000/api/health |
| Métriques | http://localhost:5000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |
| cAdvisor | http://localhost:8081 |

## Images Docker Hub
- https://hub.docker.com/r/ahlemzm/taskflow-backend
- https://hub.docker.com/r/ahlemzm/taskflow-frontend

## CI/CD (Jenkins)
Le `Jenkinsfile` exécute : installation des dépendances, tests, construction des images, envoi sur Docker Hub. Le pipeline se déclenche automatiquement à chaque push sur `main` (Poll SCM).

## Tests
```
cd backend
npm test
```

## Supervision
Prometheus collecte `/metrics` du backend et cAdvisor. Le dashboard Grafana `TaskFlow Monitoring` (export : `monitoring/grafana-dashboard.json`) affiche les requêtes par seconde, la latence p95, les erreurs 5xx, le CPU et la mémoire.