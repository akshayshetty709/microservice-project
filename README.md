# 🚀 Microservices DevOps Pipeline

A complete DevOps project covering Kubernetes (Kops), SonarQube, Harbor, Helm, Prometheus & Grafana.

## 📁 Project Structure

```
microservices-project/
├── k8s/
│   ├── kops-cluster.yaml         # Kops K8s cluster definition
│   └── namespaces.yaml           # All K8s namespaces
├── helm-charts/
│   └── my-microservice/
│       ├── Chart.yaml            # Chart metadata
│       ├── values.yaml           # Default values
│       └── templates/
│           ├── deployment.yaml   # Deployment template
│           ├── service.yaml      # Service template
│           ├── ingress.yaml      # Ingress template
│           └── hpa.yaml          # Horizontal Pod Autoscaler
├── monitoring/
│   ├── prometheus-values.yaml    # Prometheus + Grafana config
│   └── prometheus-rules.yaml    # Alert rules
├── Dockerfile                    # Multi-stage Docker build
├── Jenkinsfile                   # Full CI/CD pipeline
└── sonar-project.properties      # SonarQube config
```

## 🛠️ Setup Order

1. **Kops** → Spin up K8s cluster on AWS
2. **Harbor** → Deploy private Docker registry
3. **SonarQube** → Deploy code quality tool
4. **Build & Push** → Docker build → push to Harbor
5. **Helm** → Deploy microservice to K8s
6. **Prometheus + Grafana** → Monitor the cluster & app

## ⚙️ Prerequisites

- AWS CLI configured
- kubectl installed
- Helm 3.x installed
- kops installed
- Docker installed

## 🚦 Quick Start

```bash
# 1. Create cluster
export KOPS_STATE_STORE=s3://my-kops-state-store
export NAME=mycluster.k8s.local
kops create -f k8s/kops-cluster.yaml
kops update cluster --name ${NAME} --yes --admin
kops validate cluster --wait 10m

# 2. Apply namespaces
kubectl apply -f k8s/namespaces.yaml

# 3. Deploy Harbor
helm repo add harbor https://helm.goharbor.io
helm install harbor harbor/harbor -n harbor -f harbor-values.yaml

# 4. Deploy SonarQube
helm repo add sonarqube https://SonarSource.github.io/helm-chart-sonarqube
helm install sonarqube sonarqube/sonarqube -n sonarqube

# 5. Deploy app via Helm
helm install my-app helm-charts/my-microservice -n production

# 6. Deploy monitoring stack
helm install kube-prometheus prometheus-community/kube-prometheus-stack \
  -n monitoring -f monitoring/prometheus-values.yaml
```
