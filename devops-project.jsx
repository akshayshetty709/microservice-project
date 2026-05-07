import { useState } from "react";

const phases = [
  {
    id: 1,
    icon: "☸️",
    title: "Kubernetes Cluster Setup",
    subtitle: "Self-Managed via Kops",
    color: "#00D4FF",
    accent: "#0099BB",
    steps: [
      {
        title: "Prerequisites & AWS Setup",
        cmds: [
          "# Install kops & kubectl",
          "curl -Lo kops https://github.com/kubernetes/kops/releases/download/v1.28.0/kops-linux-amd64",
          "chmod +x kops && sudo mv kops /usr/local/bin/",
          "",
          "# Install AWS CLI & configure",
          "aws configure",
          "",
          "# Create S3 bucket for kops state store",
          "aws s3api create-bucket --bucket my-kops-state-store --region us-east-1",
          "aws s3api put-bucket-versioning --bucket my-kops-state-store --versioning-configuration Status=Enabled",
          "",
          "# Set env variables",
          "export KOPS_STATE_STORE=s3://my-kops-state-store",
          "export NAME=mycluster.k8s.local",
        ],
      },
      {
        title: "Create & Validate Cluster",
        cmds: [
          "# Create cluster config",
          "kops create cluster \\",
          "  --name=${NAME} \\",
          "  --cloud=aws \\",
          "  --zones=us-east-1a,us-east-1b \\",
          "  --master-size=t3.medium \\",
          "  --node-size=t3.medium \\",
          "  --node-count=3 \\",
          "  --networking=calico",
          "",
          "# Apply and create cluster",
          "kops update cluster --name ${NAME} --yes --admin",
          "",
          "# Validate (wait ~10 mins)",
          "kops validate cluster --wait 10m",
          "kubectl get nodes",
        ],
      },
    ],
  },
  {
    id: 2,
    icon: "🔍",
    title: "SonarQube Setup",
    subtitle: "Code Quality & Security Analysis",
    color: "#FF6B35",
    accent: "#CC5020",
    steps: [
      {
        title: "Deploy SonarQube via Helm",
        cmds: [
          "# Add SonarQube Helm repo",
          "helm repo add sonarqube https://SonarSource.github.io/helm-chart-sonarqube",
          "helm repo update",
          "",
          "# Create namespace",
          "kubectl create namespace sonarqube",
          "",
          "# Install SonarQube",
          "helm install sonarqube sonarqube/sonarqube \\",
          "  --namespace sonarqube \\",
          "  --set service.type=LoadBalancer \\",
          "  --set persistence.enabled=true \\",
          "  --set persistence.size=10Gi",
          "",
          "# Get SonarQube URL",
          "kubectl get svc -n sonarqube",
        ],
      },
      {
        title: "Configure Project & Scanner",
        cmds: [
          "# sonar-project.properties (in your repo root)",
          "sonar.projectKey=my-microservice",
          "sonar.projectName=My Microservice",
          "sonar.projectVersion=1.0",
          "sonar.sources=src",
          "sonar.language=java",
          "sonar.java.binaries=target/classes",
          "",
          "# Run scanner (in CI pipeline)",
          "sonar-scanner \\",
          "  -Dsonar.host.url=http://<SONAR_URL> \\",
          "  -Dsonar.login=<TOKEN>",
        ],
      },
    ],
  },
  {
    id: 3,
    icon: "🐳",
    title: "Harbor Registry Setup",
    subtitle: "Private Docker Image Storage",
    color: "#A855F7",
    accent: "#7C3AED",
    steps: [
      {
        title: "Install Harbor via Helm",
        cmds: [
          "# Add Harbor Helm repo",
          "helm repo add harbor https://helm.goharbor.io",
          "helm repo update",
          "",
          "# Create namespace",
          "kubectl create namespace harbor",
          "",
          "# Install Harbor",
          "helm install harbor harbor/harbor \\",
          "  --namespace harbor \\",
          "  --set expose.type=loadBalancer \\",
          "  --set expose.tls.enabled=false \\",
          "  --set externalURL=http://<HARBOR_LB_IP> \\",
          "  --set harborAdminPassword=Harbor12345",
          "",
          "# Get Harbor IP",
          "kubectl get svc -n harbor",
        ],
      },
      {
        title: "Push Images to Harbor",
        cmds: [
          "# Login to Harbor",
          "docker login <HARBOR_LB_IP>",
          "",
          "# Build your microservice image",
          "docker build -t my-microservice:1.0 .",
          "",
          "# Tag & Push to Harbor",
          "docker tag my-microservice:1.0 \\",
          "  <HARBOR_LB_IP>/myproject/my-microservice:1.0",
          "",
          "docker push \\",
          "  <HARBOR_LB_IP>/myproject/my-microservice:1.0",
        ],
      },
    ],
  },
  {
    id: 4,
    icon: "⛵",
    title: "Helm Charts",
    subtitle: "Package & Deploy Microservices",
    color: "#10B981",
    accent: "#059669",
    steps: [
      {
        title: "Create Helm Chart",
        cmds: [
          "# Create chart skeleton",
          "helm create my-microservice",
          "",
          "# Directory structure:",
          "# my-microservice/",
          "#   Chart.yaml",
          "#   values.yaml",
          "#   templates/",
          "#     deployment.yaml",
          "#     service.yaml",
          "#     ingress.yaml",
          "#     hpa.yaml",
          "",
          "# Edit values.yaml",
          "image:",
          "  repository: <HARBOR_IP>/myproject/my-microservice",
          "  tag: '1.0'",
          "  pullPolicy: IfNotPresent",
          "replicaCount: 2",
          "service:",
          "  type: ClusterIP",
          "  port: 8080",
        ],
      },
      {
        title: "Deploy & Manage Releases",
        cmds: [
          "# Lint your chart",
          "helm lint my-microservice/",
          "",
          "# Dry run to validate",
          "helm install my-app my-microservice/ --dry-run --debug",
          "",
          "# Deploy to cluster",
          "helm install my-app my-microservice/ \\",
          "  --namespace production \\",
          "  --create-namespace",
          "",
          "# Upgrade release",
          "helm upgrade my-app my-microservice/ \\",
          "  --set image.tag=2.0",
          "",
          "# Check releases",
          "helm list --all-namespaces",
          "kubectl get pods -n production",
        ],
      },
    ],
  },
  {
    id: 5,
    icon: "📊",
    title: "Prometheus & Grafana",
    subtitle: "Monitoring & Alerting",
    color: "#F59E0B",
    accent: "#D97706",
    steps: [
      {
        title: "Install kube-prometheus-stack",
        cmds: [
          "# Add prometheus community repo",
          "helm repo add prometheus-community \\",
          "  https://prometheus-community.github.io/helm-charts",
          "helm repo update",
          "",
          "# Create namespace",
          "kubectl create namespace monitoring",
          "",
          "# Install full monitoring stack",
          "helm install kube-prometheus \\",
          "  prometheus-community/kube-prometheus-stack \\",
          "  --namespace monitoring \\",
          "  --set grafana.service.type=LoadBalancer \\",
          "  --set prometheus.service.type=LoadBalancer",
          "",
          "# Get Grafana URL & password",
          "kubectl get svc -n monitoring",
          "kubectl get secret kube-prometheus-grafana \\",
          "  -n monitoring -o jsonpath='{.data.admin-password}' | base64 -d",
        ],
      },
      {
        title: "Add App Metrics & Alerts",
        cmds: [
          "# Add to your app's values.yaml for scraping",
          "podAnnotations:",
          "  prometheus.io/scrape: 'true'",
          "  prometheus.io/port: '8080'",
          "  prometheus.io/path: '/actuator/prometheus'",
          "",
          "# Create PrometheusRule for alerting",
          "apiVersion: monitoring.coreos.com/v1",
          "kind: PrometheusRule",
          "metadata:",
          "  name: app-alerts",
          "  namespace: monitoring",
          "spec:",
          "  groups:",
          "  - name: app.rules",
          "    rules:",
          "    - alert: HighErrorRate",
          "      expr: rate(http_requests_total{status='500'}[5m]) > 0.1",
          "      for: 2m",
          "      labels:",
          "        severity: critical",
        ],
      },
    ],
  },
];

const pipeline = [
  { step: "Code Push", icon: "💻", desc: "Dev pushes to Git" },
  { step: "SonarQube", icon: "🔍", desc: "Code quality gate" },
  { step: "Docker Build", icon: "🐳", desc: "Build & push to Harbor" },
  { step: "Helm Deploy", icon: "⛵", desc: "Deploy to K8s cluster" },
  { step: "Prometheus", icon: "📊", desc: "Metrics & alerting" },
];

export default function App() {
  const [activePhase, setActivePhase] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [copied, setCopied] = useState(null);

  const copyCode = (text, id) => {
    navigator.clipboard.writeText(text.join("\n"));
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const selected = phases.find((p) => p.id === activePhase);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0E1A",
      fontFamily: "'Courier New', monospace",
      color: "#E2E8F0",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid #1E2A3A",
        padding: "28px 40px",
        background: "linear-gradient(180deg, #0D1321 0%, #0A0E1A 100%)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            background: "#00D4FF22",
            border: "1px solid #00D4FF44",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11,
            color: "#00D4FF",
            letterSpacing: 2,
          }}>DEVOPS PROJECT</div>
        </div>
        <h1 style={{
          margin: 0,
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "Georgia, serif",
          letterSpacing: -0.5,
        }}>
          Microservices Deployment Pipeline
        </h1>
        <p style={{ margin: "8px 0 0", color: "#64748B", fontSize: 14 }}>
          Kops · SonarQube · Harbor · Helm · Prometheus · Grafana
        </p>
      </div>

      {/* CI/CD Flow */}
      <div style={{ padding: "28px 40px", borderBottom: "1px solid #1E2A3A" }}>
        <div style={{ fontSize: 11, color: "#64748B", letterSpacing: 2, marginBottom: 16 }}>
          ── PIPELINE FLOW ──────────────────────────
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto", paddingBottom: 8 }}>
          {pipeline.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={{
                background: "#111827",
                border: "1px solid #1E2A3A",
                borderRadius: 8,
                padding: "12px 18px",
                textAlign: "center",
                minWidth: 100,
              }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{p.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#CBD5E1" }}>{p.step}</div>
                <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{p.desc}</div>
              </div>
              {i < pipeline.length - 1 && (
                <div style={{ color: "#334155", fontSize: 20, padding: "0 6px", flexShrink: 0 }}>──›</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Phase Cards */}
      <div style={{ padding: "28px 40px" }}>
        <div style={{ fontSize: 11, color: "#64748B", letterSpacing: 2, marginBottom: 20 }}>
          ── SELECT A PHASE TO EXPLORE ──────────────
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
          {phases.map((phase) => (
            <button
              key={phase.id}
              onClick={() => { setActivePhase(activePhase === phase.id ? null : phase.id); setActiveStep(0); }}
              style={{
                background: activePhase === phase.id
                  ? `${phase.color}18`
                  : "#111827",
                border: `1px solid ${activePhase === phase.id ? phase.color + "88" : "#1E2A3A"}`,
                borderRadius: 10,
                padding: "18px 16px",
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.2s",
                color: "#E2E8F0",
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 10 }}>{phase.icon}</div>
              <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: activePhase === phase.id ? phase.color : "#CBD5E1",
                marginBottom: 4,
              }}>{phase.title}</div>
              <div style={{ fontSize: 11, color: "#475569" }}>{phase.subtitle}</div>
              <div style={{
                marginTop: 12,
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: activePhase === phase.id ? phase.color : "#334155",
              }}>
                <span style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: activePhase === phase.id ? phase.color : "#334155",
                  display: "inline-block",
                }}></span>
                {activePhase === phase.id ? "Viewing" : "Click to open"}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Phase Detail */}
      {selected && (
        <div style={{ padding: "0 40px 40px" }}>
          <div style={{
            background: "#0D1321",
            border: `1px solid ${selected.color}44`,
            borderRadius: 12,
            overflow: "hidden",
          }}>
            {/* Phase Header */}
            <div style={{
              background: `linear-gradient(135deg, ${selected.color}18 0%, transparent 100%)`,
              padding: "24px 28px",
              borderBottom: `1px solid ${selected.color}33`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 32, marginBottom: 6 }}>{selected.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: selected.color, fontFamily: "Georgia, serif" }}>
                  {selected.title}
                </div>
                <div style={{ fontSize: 13, color: "#64748B" }}>{selected.subtitle}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {selected.steps.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveStep(i)}
                    style={{
                      background: activeStep === i ? selected.color : "#1E2A3A",
                      color: activeStep === i ? "#000" : "#64748B",
                      border: "none",
                      borderRadius: 6,
                      padding: "8px 16px",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "'Courier New', monospace",
                    }}
                  >
                    Step {i + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Step Content */}
            <div style={{ padding: 28 }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}>
                <div>
                  <span style={{ color: selected.color, fontSize: 12, fontWeight: 700 }}>
                    STEP {activeStep + 1}/{selected.steps.length}
                  </span>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#E2E8F0", marginTop: 4 }}>
                    {selected.steps[activeStep].title}
                  </div>
                </div>
                <button
                  onClick={() => copyCode(selected.steps[activeStep].cmds, `${selected.id}-${activeStep}`)}
                  style={{
                    background: copied === `${selected.id}-${activeStep}` ? "#10B98133" : "#1E2A3A",
                    border: `1px solid ${copied === `${selected.id}-${activeStep}` ? "#10B981" : "#334155"}`,
                    borderRadius: 6,
                    padding: "8px 16px",
                    fontSize: 12,
                    color: copied === `${selected.id}-${activeStep}` ? "#10B981" : "#64748B",
                    cursor: "pointer",
                    fontFamily: "'Courier New', monospace",
                    transition: "all 0.2s",
                  }}
                >
                  {copied === `${selected.id}-${activeStep}` ? "✓ Copied!" : "⎘ Copy"}
                </button>
              </div>

              {/* Terminal */}
              <div style={{
                background: "#060A14",
                border: "1px solid #1E2A3A",
                borderRadius: 8,
                overflow: "hidden",
              }}>
                <div style={{
                  background: "#0D1321",
                  padding: "10px 16px",
                  borderBottom: "1px solid #1E2A3A",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF5F57" }}></div>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FFBD2E" }}></div>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28CA41" }}></div>
                  <span style={{ fontSize: 11, color: "#334155", marginLeft: 8 }}>bash — devops-terminal</span>
                </div>
                <div style={{ padding: "20px 24px", overflowX: "auto" }}>
                  {selected.steps[activeStep].cmds.map((line, i) => (
                    <div key={i} style={{
                      fontSize: 13,
                      lineHeight: 1.8,
                      color: line.startsWith("#")
                        ? "#475569"
                        : line === ""
                        ? "#1E2A3A"
                        : line.includes("=") && !line.includes("helm") && !line.includes("kubectl") && !line.includes("docker") && !line.includes("aws") && !line.includes("kops") && !line.includes("sonar") && !line.includes("  ")
                        ? "#A78BFA"
                        : line.startsWith("  ") || line.includes(":")
                        ? "#34D399"
                        : "#E2E8F0",
                      whiteSpace: "pre",
                    }}>
                      {line === "" ? "\u00A0" : (
                        <>
                          {!line.startsWith("#") && !line.startsWith("  ") && !line.includes(":") && line !== "" && (
                            <span style={{ color: selected.color, marginRight: 8 }}>$</span>
                          )}
                          {line}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Structure */}
      <div style={{ padding: "0 40px 40px" }}>
        <div style={{ fontSize: 11, color: "#64748B", letterSpacing: 2, marginBottom: 16 }}>
          ── PROJECT REPO STRUCTURE ─────────────────
        </div>
        <div style={{
          background: "#060A14",
          border: "1px solid #1E2A3A",
          borderRadius: 10,
          padding: "20px 24px",
          fontFamily: "'Courier New', monospace",
          fontSize: 13,
        }}>
          {[
            ["📁", "microservices-project/", "#00D4FF"],
            ["├── 📁", "k8s/", "#A855F7"],
            ["|   ├── 📄", "kops-cluster.yaml", "#CBD5E1"],
            ["|   └── 📄", "namespaces.yaml", "#CBD5E1"],
            ["├── 📁", "helm-charts/", "#10B981"],
            ["|   └── 📁", "my-microservice/", "#10B981"],
            ["|       ├── 📄", "Chart.yaml", "#CBD5E1"],
            ["|       ├── 📄", "values.yaml", "#CBD5E1"],
            ["|       └── 📁", "templates/", "#CBD5E1"],
            ["├── 📁", "monitoring/", "#F59E0B"],
            ["|   ├── 📄", "prometheus-values.yaml", "#CBD5E1"],
            ["|   └── 📄", "grafana-dashboards/", "#CBD5E1"],
            ["├── 📄", "Dockerfile", "#FF6B35"],
            ["├── 📄", "sonar-project.properties", "#FF6B35"],
            ["├── 📄", "Jenkinsfile", "#64748B"],
            ["└── 📄", "README.md", "#64748B"],
          ].map(([prefix, name, color], i) => (
            <div key={i} style={{ lineHeight: 2, color: "#475569" }}>
              <span>{prefix} </span>
              <span style={{ color }}>{name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        borderTop: "1px solid #1E2A3A",
        padding: "20px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <div style={{ fontSize: 12, color: "#334155" }}>
          Built for DevOps Practice · Kops + SonarQube + Harbor + Helm + Prometheus
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {["K8s", "Helm", "Harbor", "Prometheus"].map((tag) => (
            <span key={tag} style={{
              background: "#111827",
              border: "1px solid #1E2A3A",
              borderRadius: 4,
              padding: "3px 10px",
              fontSize: 11,
              color: "#475569",
            }}>{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
