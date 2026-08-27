import { SampleWorkday, SkillDocument, TokenTelemetry } from '../types';

export const SAMPLE_WORKDAYS: SampleWorkday[] = [
  {
    id: 'sample_devops_kubernetes',
    title: 'Kubernetes Incident Triage & Helm Rollback',
    category: 'DevOps & Cloud SRE',
    duration: 184,
    durationFormatted: '03:04',
    tools: ['Terminal / Zsh', 'kubectl', 'k9s', 'Helm', 'Grafana', 'VS Code', 'GitHub'],
    description: 'A DevOps engineer investigating a crashlooping production microservice, checking Prometheus metrics in Grafana, inspecting pod logs with kubectl, fixing Helm values.yaml, and performing a safe rollback.',
    thumbnailColor: 'from-amber-600 to-orange-700',
    expectedSkillsCount: 3,
    presetKeyframes: [
      {
        timestamp: 0,
        formattedTime: '00:00',
        actionSummary: 'Opening Grafana dashboard; noticing 502 error rate spike on auth-service',
        screenTitle: 'Grafana Metrics: auth-service HTTP 5xx Spike',
        appContext: 'Grafana Cloud / Browser',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#0f172a">
          <rect width="800" height="450" fill="#0b0f19"/>
          <rect x="0" y="0" width="800" height="32" fill="#1e293b"/>
          <circle cx="20" cy="16" r="6" fill="#ef4444"/>
          <circle cx="38" cy="16" r="6" fill="#f59e0b"/>
          <circle cx="56" cy="16" r="6" fill="#10b981"/>
          <text x="80" y="20" fill="#94a3b8" font-family="monospace" font-size="12">https://grafana.internal.infra/d/auth-prod-k8s</text>
          <rect x="40" y="60" width="340" height="160" rx="8" fill="#1e293b"/>
          <text x="55" y="85" fill="#f87171" font-family="sans-serif" font-weight="bold" font-size="14">🔥 HTTP 502 Bad Gateway Rate: 34.2%</text>
          <path d="M 60 180 Q 150 170 200 130 T 360 80" fill="none" stroke="#ef4444" stroke-width="3"/>
          <rect x="420" y="60" width="340" height="160" rx="8" fill="#1e293b"/>
          <text x="435" y="85" fill="#38bdf8" font-family="sans-serif" font-weight="bold" font-size="14">CPU & Memory Utilization: 98% (OOMKilled)</text>
          <rect x="40" y="240" width="720" height="170" rx="8" fill="#0f172a" stroke="#334155"/>
          <text x="55" y="265" fill="#e2e8f0" font-family="monospace" font-size="12">Target Pod: auth-service-7f8d99c4b-x92q1 (Status: CrashLoopBackOff)</text>
          <text x="55" y="295" fill="#ef4444" font-family="monospace" font-size="11">[ERROR] OutOfMemoryError: Container memory limit (512Mi) exceeded</text>
        </svg>`,
      },
      {
        timestamp: 45,
        formattedTime: '00:45',
        actionSummary: 'Switching to iTerm2 terminal; executing kubectl logs and describe pod commands',
        screenTitle: 'Terminal: kubectl describe pod auth-service-7f8d99c4b-x92q1',
        appContext: 'iTerm2 / Zsh',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#020617">
          <rect width="800" height="450" fill="#020617"/>
          <rect x="0" y="0" width="800" height="30" fill="#0f172a"/>
          <text x="20" y="20" fill="#22c55e" font-family="monospace" font-size="12">sre-engineer@prod-bastion:~$</text>
          <text x="30" y="60" fill="#38bdf8" font-family="monospace" font-size="13">$ kubectl get pods -n auth-prod -l app=auth-service</text>
          <text x="30" y="90" fill="#94a3b8" font-family="monospace" font-size="12">NAME                            READY   STATUS             RESTARTS   AGE</text>
          <text x="30" y="115" fill="#f87171" font-family="monospace" font-size="12">auth-service-7f8d99c4b-x92q1   0/1     CrashLoopBackOff   6 (2m ago) 14m</text>
          <text x="30" y="140" fill="#f87171" font-family="monospace" font-size="12">auth-service-7f8d99c4b-mk82v   0/1     OOMKilled          5 (4m ago) 14m</text>
          <text x="30" y="180" fill="#38bdf8" font-family="monospace" font-size="13">$ helm history auth-service -n auth-prod</text>
          <text x="30" y="210" fill="#94a3b8" font-family="monospace" font-size="12">REVISION  UPDATED                   STATUS      CHART              APP VERSION</text>
          <text x="30" y="235" fill="#10b981" font-family="monospace" font-size="12">41        Wed Oct 14 09:30:10 2025  superseded  auth-chart-2.4.0   v2.4.0 (Stable)</text>
          <text x="30" y="260" fill="#ef4444" font-family="monospace" font-size="12">42        Wed Oct 14 14:15:02 2025  deployed    auth-chart-2.5.0   v2.5.0 (Failed)</text>
        </svg>`,
      },
      {
        timestamp: 110,
        formattedTime: '01:50',
        actionSummary: 'Executing Helm rollback command to revision 41 and verifying pods start cleanly',
        screenTitle: 'Helm Rollback: helm rollback auth-service 41 -n auth-prod',
        appContext: 'Terminal / Helm CLI',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#020617">
          <rect width="800" height="450" fill="#020617"/>
          <text x="30" y="50" fill="#38bdf8" font-family="monospace" font-size="14">$ helm rollback auth-service 41 -n auth-prod --wait</text>
          <text x="30" y="80" fill="#10b981" font-family="monospace" font-size="13">Rollback to 41 was a success! Happy Helming!</text>
          <text x="30" y="120" fill="#38bdf8" font-family="monospace" font-size="14">$ kubectl get pods -n auth-prod -w</text>
          <text x="30" y="150" fill="#94a3b8" font-family="monospace" font-size="12">NAME                            READY   STATUS    RESTARTS   AGE</text>
          <text x="30" y="175" fill="#10b981" font-family="monospace" font-size="12">auth-service-6b45d97f8-abc01   1/1     Running   0          18s</text>
          <text x="30" y="200" fill="#10b981" font-family="monospace" font-size="12">auth-service-6b45d97f8-abc02   1/1     Running   0          14s</text>
          <text x="30" y="240" fill="#e2e8f0" font-family="monospace" font-size="13">Health checks 200 OK. Traffic restored.</text>
        </svg>`,
      },
      {
        timestamp: 160,
        formattedTime: '02:40',
        actionSummary: 'Opening VS Code; editing helm/values.yaml to adjust memory limit from 512Mi to 1Gi and opening GitHub PR',
        screenTitle: 'VS Code: auth-service helm/values.yaml memory limits fix',
        appContext: 'VS Code & Git',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#1e1e1e">
          <rect width="800" height="450" fill="#1e1e1e"/>
          <rect x="0" y="0" width="220" height="450" fill="#252526"/>
          <text x="20" y="40" fill="#cccccc" font-family="sans-serif" font-size="12">EXPLORER</text>
          <text x="30" y="70" fill="#58a6ff" font-family="sans-serif" font-size="12">📄 values.yaml</text>
          <text x="250" y="40" fill="#9cdcfe" font-family="monospace" font-size="13">resources:</text>
          <text x="270" y="70" fill="#9cdcfe" font-family="monospace" font-size="13">  limits:</text>
          <text x="290" y="100" fill="#ce9178" font-family="monospace" font-size="13">    cpu: 1000m</text>
          <rect x="280" y="115" width="250" height="24" fill="#064e3b"/>
          <text x="290" y="132" fill="#4ade80" font-family="monospace" font-size="13">+   memory: 1024Mi # increased from 512Mi</text>
          <text x="250" y="200" fill="#38bdf8" font-family="monospace" font-size="13">$ git commit -m "fix(k8s): increase auth-service memory limit to 1Gi to resolve OOM"</text>
          <text x="250" y="230" fill="#38bdf8" font-family="monospace" font-size="13">$ git push origin fix/auth-oom-increase</text>
        </svg>`,
      },
    ],
  },
  {
    id: 'sample_pr_review_fullstack',
    title: 'Full-Stack PR Review, Local Verification & Merge',
    category: 'Software Engineering',
    duration: 142,
    durationFormatted: '02:22',
    tools: ['GitHub PR UI', 'VS Code', 'Chrome DevTools', 'Vitest', 'Git CLI'],
    description: 'A Senior Software Engineer reviewing an open PR for user authentication refactoring, fetching the git branch locally, executing unit & integration test suites, and approving with squash merge.',
    thumbnailColor: 'from-blue-600 to-indigo-700',
    expectedSkillsCount: 3,
    presetKeyframes: [
      {
        timestamp: 0,
        formattedTime: '00:00',
        actionSummary: 'Inspecting GitHub Pull Request #482 files changed tab and diff',
        screenTitle: 'GitHub: PR #482 Refactor OAuth session tokens and refresh logic',
        appContext: 'GitHub / Browser',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#0d1117">
          <rect width="800" height="450" fill="#0d1117"/>
          <rect x="20" y="20" width="760" height="60" rx="6" fill="#161b22" stroke="#30363d"/>
          <text x="40" y="55" fill="#58a6ff" font-family="sans-serif" font-size="18" font-weight="bold">PR #482: feat(auth): add automatic JWT token refresh on 401</text>
          <rect x="20" y="95" width="760" height="320" rx="6" fill="#161b22" stroke="#30363d"/>
          <text x="40" y="130" fill="#7ee787" font-family="monospace" font-size="13">+ export async function refreshAuthToken(): Promise&lt;string&gt;</text>
          <text x="40" y="160" fill="#7ee787" font-family="monospace" font-size="13">+   const res = await api.post('/auth/refresh', { refreshToken });</text>
          <text x="40" y="190" fill="#7ee787" font-family="monospace" font-size="13">+   setAccessToken(res.data.token);</text>
        </svg>`,
      },
      {
        timestamp: 50,
        formattedTime: '00:50',
        actionSummary: 'Checking out branch locally via gh pr checkout 482 and running npm test',
        screenTitle: 'Terminal: gh pr checkout 482 && npm run test:auth',
        appContext: 'Terminal & Vitest',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#0f172a">
          <rect width="800" height="450" fill="#0f172a"/>
          <text x="30" y="50" fill="#38bdf8" font-family="monospace" font-size="13">$ gh pr checkout 482</text>
          <text x="30" y="80" fill="#94a3b8" font-family="monospace" font-size="12">Switched to branch 'feat/jwt-refresh-flow'</text>
          <text x="30" y="120" fill="#38bdf8" font-family="monospace" font-size="13">$ npm run test:auth</text>
          <text x="30" y="150" fill="#4ade80" font-family="monospace" font-size="12">✓ tests/auth.test.ts (8 tests passed)</text>
          <text x="30" y="175" fill="#4ade80" font-family="monospace" font-size="12">✓ tests/token-refresh.test.ts (5 tests passed)</text>
          <text x="30" y="210" fill="#e2e8f0" font-family="monospace" font-size="13">Test Files 2 passed (2) | Tests 13 passed (13)</text>
        </svg>`,
      },
      {
        timestamp: 110,
        formattedTime: '01:50',
        actionSummary: 'Approving PR on GitHub and executing Squash and Merge',
        screenTitle: 'GitHub: Approving Review and Executing Squash and Merge',
        appContext: 'GitHub UI',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#0d1117">
          <rect width="800" height="450" fill="#0d1117"/>
          <rect x="200" y="80" width="400" height="280" rx="8" fill="#161b22" stroke="#30363d"/>
          <text x="230" y="120" fill="#ffffff" font-family="sans-serif" font-size="16" font-weight="bold">Submit review</text>
          <circle cx="240" cy="160" r="8" fill="#238636"/>
          <text x="260" y="165" fill="#ffffff" font-family="sans-serif" font-size="14">Approve</text>
          <rect x="230" y="240" width="340" height="40" rx="6" fill="#238636"/>
          <text x="330" y="265" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="14">Squash and merge</text>
        </svg>`,
      },
    ],
  },
  {
    id: 'sample_data_engineering_pandas',
    title: 'Data ETL Pipeline: CSV Cleaning to S3 Parquet',
    category: 'Data Engineering',
    duration: 165,
    durationFormatted: '02:45',
    tools: ['Jupyter Lab', 'Python', 'Pandas', 'DuckDB', 'AWS S3 CLI'],
    description: 'Data engineer profiling raw messy e-commerce transaction logs, imputing missing customer values, calculating rolling 7-day LTV, and uploading partitioned Parquet files to AWS S3.',
    thumbnailColor: 'from-emerald-600 to-teal-700',
    expectedSkillsCount: 3,
    presetKeyframes: [
      {
        timestamp: 0,
        formattedTime: '00:00',
        actionSummary: 'Loading raw transactions CSV in Jupyter Notebook; checking df.isnull().sum()',
        screenTitle: 'Jupyter Lab: Data Profiling & Null Value Detection',
        appContext: 'Jupyter / Python 3.11',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#1e1e1e">
          <rect width="800" height="450" fill="#1e1e1e"/>
          <text x="30" y="40" fill="#e5e7eb" font-family="monospace" font-size="13">In [1]: import pandas as pd; import duckdb</text>
          <text x="30" y="70" fill="#e5e7eb" font-family="monospace" font-size="13">        df = pd.read_csv('raw_txs_2025.csv')</text>
          <text x="30" y="100" fill="#e5e7eb" font-family="monospace" font-size="13">        df.info()</text>
          <text x="30" y="140" fill="#9ca3af" font-family="monospace" font-size="12">RangeIndex: 450,000 entries, 0 to 449999</text>
          <text x="30" y="165" fill="#f87171" font-family="monospace" font-size="12">user_id: 412,000 non-null (38,000 nulls detected)</text>
          <text x="30" y="190" fill="#4ade80" font-family="monospace" font-size="12">amount_usd: 450,000 non-null float64</text>
        </svg>`,
      },
      {
        timestamp: 60,
        formattedTime: '01:00',
        actionSummary: 'Imputing missing IDs, converting timestamps to UTC, creating 7-day rolling aggregates',
        screenTitle: 'Jupyter Lab: Feature Transformation & Window Aggregation',
        appContext: 'Jupyter Notebook',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#1e1e1e">
          <rect width="800" height="450" fill="#1e1e1e"/>
          <text x="30" y="40" fill="#e5e7eb" font-family="monospace" font-size="13">In [4]: # Clean and partition pipeline</text>
          <text x="30" y="70" fill="#38bdf8" font-family="monospace" font-size="13">        df['timestamp'] = pd.to_datetime(df['timestamp'], utc=True)</text>
          <text x="30" y="100" fill="#38bdf8" font-family="monospace" font-size="13">        df['date_partition'] = df['timestamp'].dt.strftime('%Y-%m-%d')</text>
          <text x="30" y="130" fill="#38bdf8" font-family="monospace" font-size="13">        df.dropna(subset=['user_id'], inplace=True)</text>
          <text x="30" y="170" fill="#4ade80" font-family="monospace" font-size="12">✓ Output shape: (412000, 8) | Memory usage reduced by 42%</text>
        </svg>`,
      },
      {
        timestamp: 130,
        formattedTime: '02:10',
        actionSummary: 'Exporting optimized snappy parquet partitioned dataset and syncing to S3 bucket',
        screenTitle: 'Terminal: aws s3 sync ./parquet_out s3://analytics-lake/txs-curated/',
        appContext: 'AWS CLI & PyArrow',
        svgContent: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" fill="#0f172a">
          <rect width="800" height="450" fill="#0f172a"/>
          <text x="30" y="50" fill="#38bdf8" font-family="monospace" font-size="13">$ df.to_parquet('./parquet_out', partition_cols=['date_partition'], compression='snappy')</text>
          <text x="30" y="90" fill="#38bdf8" font-family="monospace" font-size="13">$ aws s3 sync ./parquet_out s3://analytics-lake-prod/curated/transactions/</text>
          <text x="30" y="125" fill="#10b981" font-family="monospace" font-size="12">upload: parquet_out/date_partition=2025-10-01/part-0.parquet (1.2 MB)</text>
          <text x="30" y="150" fill="#10b981" font-family="monospace" font-size="12">upload: parquet_out/date_partition=2025-10-02/part-0.parquet (1.4 MB)</text>
          <text x="30" y="190" fill="#e2e8f0" font-family="monospace" font-size="13">✓ Pipeline execution complete in 3.42s</text>
        </svg>`,
      },
    ],
  },
];

/**
 * Pre-generated mock skills for offline testing or instant preview
 */
export function getPresetSampleSkills(sampleId: string): SkillDocument[] {
  if (sampleId === 'sample_devops_kubernetes') {
    return [
      {
        id: 'triage-k8s-pod-crashloop',
        name: 'Triage Kubernetes Pod CrashLoopBackOff and OOMKilled Errors',
        description: 'Systematic workflow for diagnosing microservice memory exhaustion and crash loops in production Kubernetes clusters using kubectl and Grafana.',
        category: 'DevOps & SRE',
        difficulty: 'Intermediate',
        timeRange: { startSeconds: 0, endSeconds: 65, startTime: '00:00', endTime: '01:05' },
        triggers: [
          'Grafana alert firing for HTTP 502/503 spikes',
          'Kubernetes pod status displaying CrashLoopBackOff or OOMKilled',
        ],
        toolsRequired: ['kubectl CLI', 'Grafana Dashboard', 'iTerm2 / Terminal'],
        steps: [
          {
            stepNumber: 1,
            title: 'Identify Failing Pods in Namespace',
            timestamp: 10,
            timeFormatted: '00:10',
            actionDescription: 'List all pods in the target namespace filtering by app label to locate unhealthy replicas.',
            commandOrCode: 'kubectl get pods -n auth-prod -l app=auth-service',
            observedUIElement: 'Terminal stdout',
          },
          {
            stepNumber: 2,
            title: 'Inspect Container Termination Reason',
            timestamp: 45,
            timeFormatted: '00:45',
            actionDescription: 'Describe the pod to verify exit code 137 (OOM) and inspect previous container termination state.',
            commandOrCode: 'kubectl describe pod <pod-name> -n auth-prod',
            observedUIElement: 'Kubernetes events table',
          },
        ],
        edgeCasesAndTips: [
          'Exit Code 137 indicates the Linux Kernel OOM killer terminated the process due to container cgroup memory limits.',
          'Always check both limits and requests in values.yaml before adjusting.',
        ],
        skillMdContent: `---
name: triage-k8s-pod-crashloop
description: Systematic workflow for diagnosing microservice memory exhaustion and crash loops in production Kubernetes clusters using kubectl and Grafana.
category: DevOps & SRE
difficulty: Intermediate
triggers:
  - Grafana alert firing for HTTP 502/503 spikes
  - Kubernetes pod status displaying CrashLoopBackOff or OOMKilled
tools_required:
  - kubectl CLI
  - Grafana Dashboard
---

# Triage Kubernetes Pod CrashLoopBackOff and OOMKilled Errors

## Overview
When microservices hit memory limits or panic during startup, Kubernetes flags the pod with \`CrashLoopBackOff\` or \`OOMKilled\`. This skill documents the standard operating procedure to quickly verify root causes without restarting healthy nodes.

## Prerequisites
- Valid cluster access configured in \`~/.kube/config\`.
- Read permissions to namespace \`auth-prod\`.

## Step-by-Step Procedure

### Step 1: List Pod Status
Run \`kubectl get pods\` with appropriate label selectors to observe current container states:
\`\`\`bash
kubectl get pods -n auth-prod -l app=auth-service
\`\`\`

### Step 2: Extract Pod Description & Exit Codes
Inspect the container lifecycle status:
\`\`\`bash
kubectl describe pod auth-service-7f8d99c4b-x92q1 -n auth-prod
\`\`\`
Look specifically for:
- \`Last State: Terminated\`
- \`Reason: OOMKilled\`
- \`Exit Code: 137\`

### Step 3: Stream Historical Crash Logs
\`\`\`bash
kubectl logs auth-service-7f8d99c4b-x92q1 -n auth-prod --previous --tail=100
\`\`\`

## Edge Cases & Best Practices
- **JVM/Node Memory Allocation**: Ensure the application runtime memory flag (\`-Xmx\` or \`--max-old-space-size\`) is set to ~75% of the cgroup limit to avoid sudden kernel kills.
`,
      },
      {
        id: 'execute-helm-rollback',
        name: 'Safely Roll Back a Failed Helm Release',
        description: 'Execute an atomic rollback to the last known stable Helm release revision in Kubernetes and verify zero-downtime health status.',
        category: 'DevOps & SRE',
        difficulty: 'Intermediate',
        timeRange: { startSeconds: 65, endSeconds: 125, startTime: '01:05', endTime: '02:05' },
        triggers: [
          'New Helm release deployment causing degraded production service',
          'Automated canary or smoke tests failing after deployment',
        ],
        toolsRequired: ['Helm 3.x CLI', 'kubectl CLI'],
        steps: [
          {
            stepNumber: 1,
            title: 'Inspect Release Revision History',
            timestamp: 75,
            timeFormatted: '01:15',
            actionDescription: 'Check previous deployment revisions and identify the last stable revision number.',
            commandOrCode: 'helm history auth-service -n auth-prod',
            observedUIElement: 'Helm release revision table',
          },
          {
            stepNumber: 2,
            title: 'Execute Atomic Rollback with Wait',
            timestamp: 110,
            timeFormatted: '01:50',
            actionDescription: 'Execute helm rollback with the --wait flag to block until pods become ready.',
            commandOrCode: 'helm rollback auth-service 41 -n auth-prod --wait',
            observedUIElement: 'Terminal success message',
          },
        ],
        edgeCasesAndTips: [
          'Always use the --wait flag to ensure traffic is not routed before the rolled-back pods pass readiness probes.',
        ],
        skillMdContent: `---
name: execute-helm-rollback
description: Execute an atomic rollback to the last known stable Helm release revision in Kubernetes and verify zero-downtime health status.
category: DevOps & SRE
difficulty: Intermediate
triggers:
  - New Helm release deployment causing degraded production service
  - Automated canary or smoke tests failing after deployment
tools_required:
  - Helm 3.x CLI
  - kubectl CLI
---

# Safely Roll Back a Failed Helm Release

## Overview
Provides a repeatable rollback procedure when a newly rolled out Helm chart release causes outages.

## Procedure
1. **Audit Revision History**:
   \`\`\`bash
   helm history auth-service -n auth-prod
   \`\`\`
2. **Execute Rollback to Stable Revision**:
   \`\`\`bash
   helm rollback auth-service 41 -n auth-prod --wait --timeout 3m
   \`\`\`
3. **Verify Pod Readiness**:
   \`\`\`bash
   kubectl rollout status deployment/auth-service -n auth-prod
   \`\`\`
`,
      },
      {
        id: 'patch-helm-resource-limits',
        name: 'Patch Kubernetes Resource Limits in Helm Values',
        description: 'Update CPU and Memory requests and limits in Helm values.yaml, test locally, and commit changes via Git.',
        category: 'DevOps & SRE',
        difficulty: 'Beginner',
        timeRange: { startSeconds: 125, endSeconds: 184, startTime: '02:05', endTime: '03:04' },
        triggers: [
          'Post-incident remediation requiring higher cgroup memory allocations',
        ],
        toolsRequired: ['VS Code', 'Git CLI', 'YAML Linter'],
        steps: [
          {
            stepNumber: 1,
            title: 'Edit values.yaml Resource Blocks',
            timestamp: 140,
            timeFormatted: '02:20',
            actionDescription: 'Increase memory limits to 1024Mi while maintaining sane baseline requests.',
            commandOrCode: 'memory: 1024Mi',
            observedUIElement: 'VS Code editor',
          },
          {
            stepNumber: 2,
            title: 'Commit and Push Remediation Branch',
            timestamp: 170,
            timeFormatted: '02:50',
            actionDescription: 'Create git branch and push fix for review.',
            commandOrCode: 'git commit -m "fix(k8s): increase memory limit to 1Gi"',
            observedUIElement: 'Git status bar',
          },
        ],
        edgeCasesAndTips: [
          'Verify node pool allocatable memory before significantly increasing container limits.',
        ],
        skillMdContent: `---
name: patch-helm-resource-limits
description: Update CPU and Memory requests and limits in Helm values.yaml, test locally, and commit changes via Git.
category: DevOps & SRE
difficulty: Beginner
triggers:
  - Post-incident remediation requiring higher cgroup memory allocations
tools_required:
  - VS Code
  - Git CLI
---

# Patch Kubernetes Resource Limits in Helm Values

## Overview
Configures proper resource allocation to prevent OOM termination without over-provisioning cluster compute.

## Values Configuration
\`\`\`yaml
resources:
  requests:
    cpu: 250m
    memory: 512Mi
  limits:
    cpu: 1000m
    memory: 1024Mi
\`\`\`

## Verification
\`\`\`bash
helm lint ./helm/auth-chart
helm template auth-test ./helm/auth-chart -f ./helm/values.yaml
\`\`\`
`,
      },
    ];
  }

  // Generic fallback
  return [];
}
