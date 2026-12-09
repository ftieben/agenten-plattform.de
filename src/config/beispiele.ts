/**
 * Beispielauswahlen für den Konfigurator, passend zu den Szenarien auf /warum.
 * Produkt-IDs sind Dateinamen in src/content/produkte (beim Build geprüft).
 * Eigene Angebote des Autors stehen bewusst nicht in den Beispielen.
 */
export const beispiele = [
  {
    titel: 'Mittelstand',
    text: 'Gemanagt in der EU-Cloud',
    ziel: 'stackit',
    iac: 'terraform',
    produkte: [
      'langgraph',
      'stackit-ai-model-serving',
      'stackit-postgresql-flex',
      'stackit-ske',
      'litellm',
      'keycloak',
      'langfuse',
      'stackit',
    ],
  },
  {
    titel: 'Verwaltung',
    text: 'Selbst betrieben, offene Modelle',
    ziel: 'kubernetes',
    iac: 'helm-kustomize',
    produkte: [
      'langgraph',
      'llama',
      'vllm',
      'qdrant',
      'kubernetes',
      'postgresql',
      'litellm',
      'keycloak',
      'harbor',
      'open-policy-agent',
      'grafana-loki',
      'opentelemetry',
    ],
  },
  {
    titel: 'Regulierte Branchen',
    text: 'Isoliert, geprüft, nachweisbar',
    ziel: 'kubernetes',
    iac: 'helm-kustomize',
    produkte: [
      'langgraph',
      'llama',
      'vllm',
      'pgvector',
      'kubernetes',
      'gvisor',
      'litellm',
      'keycloak',
      'harbor',
      'open-policy-agent',
      'nemo-guardrails',
      'falco',
      'openscap',
      'trivy',
      'grafana-loki',
      'promptfoo',
      'langfuse',
      'opentelemetry',
    ],
  },
] as const;
