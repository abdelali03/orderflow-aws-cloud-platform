# OrderFlow learning progress

## Phase 1 — Frontend foundation

Initial implementation date: **November 26, 2026**.

Status: **Local implementation complete; visual browser review and AWS deployment pending.**

- [x] Create the React + Vite JavaScript application in `frontend/`.
- [x] Build a responsive dashboard, orders table, order details and product catalog.
- [x] Separate fictional mock data from components.
- [x] Implement order search, status/date filters and pagination; catalog search/category/stock filters.
- [x] Provide loading, empty, error, retry and not-found states.
- [x] Introduce a cancellable asynchronous API adapter for later Spring Boot integration.
- [x] Use hash navigation compatible with static object storage hosting.
- [x] Add lightweight behavior tests: 21 passing.
- [x] Verify the local development server and successful static production build.
- [x] Document private S3 REST origin + CloudFront OAC hosting and cache settings.
- [x] Reserve `infrastructure/` for a future Terraform phase.
- [ ] Complete visual, mobile and interactive browser review; automation was unavailable in this environment.
- [ ] Provision and deploy AWS infrastructure separately as a learner exercise.

## Concepts introduced

- A build tool creates static artifacts; the production host does not need Node or npm.
- Content-hashed asset names support long-lived caching; the entry document needs revalidation.
- A private S3 bucket can serve a CloudFront distribution through signed OAC requests.
- S3 REST origins and website endpoints have different access-control and hosting behavior.
- Hash routing avoids object-storage rewrites for client-side views.
- A data adapter separates the frontend experience from the eventual backend implementation.
- Browser-visible configuration and static assets must never contain secrets.

## Future learning phases

1. **Static delivery:** define Terraform, configure a private bucket and CloudFront OAC, apply cache policies and verify delivery.
2. **Delivery automation:** introduce CI checks, immutable build artifacts, deployment promotion and rollback.
3. **Backend integration:** replace the mock adapter with a Spring Boot REST API and move large-data operations server-side.
4. **Identity and persistence:** choose authentication, enforce backend authorization and add durable storage.
5. **Operations:** add useful telemetry, alarms, security review and cost awareness as real infrastructure is introduced.

Future phases are placeholders, not implemented functionality. No AWS resources have been provisioned and no AWS access keys are required for Phase 1.

## Phase 1 – OrderFlow V1.1: CloudFront Deployment & Caching

**Status:** Abgeschlossen  
**Region:** eu-central-1 (Frankfurt)  
**Projekt:** `orderflow-aws-cloud-platform`  
**Anwendung:** OrderFlow V1.1 – React/Vite

### Architektur

Browser → CloudFront (HTTPS) → OAC → privater Amazon-S3-Bucket

- S3-Bucket: `orderflow-frontend-2026-unique`
- CloudFront Distribution: `EW0KCQ4GVZE47`
- CloudFront URL: https://d3arjto90q2oh.cloudfront.net/
- Default Root Object: `index.html`
- S3 Block Public Access: aktiviert
- CloudFront OAC: Sign requests (SigV4)
- CloudFront-Plan: Free ($0/Monat laut Konsole)

### Abgeschlossene Arbeiten

- [x] React V1 lokal erstellt und getestet
- [x] Produktions-Build mit Vite erzeugt
- [x] Statische Dateien nach S3 hochgeladen
- [x] Private S3-Website über CloudFront bereitgestellt
- [x] Default Root Object konfiguriert
- [x] AccessDenied-Fehler diagnostiziert und behoben
- [x] CloudFront OAC und S3 Bucket Policy überprüft
- [x] Cache-Header mit curl.exe untersucht
- [x] OrderFlow V1.1 lokal geändert und getestet
- [x] Neuen Produktions-Build erstellt
- [x] Neue Dateien nach S3 hochgeladen
- [x] CloudFront Invalidation `/*` durchgeführt
- [x] V1.1 über HTTPS erfolgreich verifiziert
- [x] Direkten anonymen S3-Zugriff erneut getestet

### Testergebnisse

| Test                        | Ergebnis                |
| --------------------------- | ----------------------- |
| React Local Test            | Passed                  |
| Production Build            | Passed                  |
| CloudFront HTTPS            | Passed                  |
| Default Root Object         | Passed                  |
| OAC Sign Requests           | Confirmed               |
| CloudFront Cache Inspection | Completed               |
| S3 Deployment               | Passed                  |
| CloudFront Invalidation     | Completed               |
| V1.1 Visible                | Passed                  |
| Anonymous S3 Access         | AccessDenied (expected) |

Alle Ergebnisse wurden im manuellen Lab bestätigt.

### Wichtige Erkenntnisse

1. S3 speichert den statischen React-Produktions-Build.
2. CloudFront liefert Dateien weltweit über HTTPS aus.
3. OAC ermöglicht authentifizierten CloudFront-Zugriff auf einen privaten S3-Origin.
4. Eine S3 Bucket Policy kann den Zugriff auf eine bestimmte CloudFront Distribution beschränken.
5. CloudFront verwendet Edge-Caching zur effizienteren Auslieferung.
6. Gehashte Asset-Dateinamen unterstützen Cache Busting.
7. Invalidations machen ausgewählte Cache-Einträge ungültig.
8. Build, Deployment und Verifikation sind getrennte Schritte.

### Aktive AWS-Ressourcen

- S3: Frontend-Bucket `orderflow-frontend-2026-unique`
- CloudFront: Distribution `EW0KCQ4GVZE47`
- S3: Separater früherer IAM/S3-Testbucket, sofern noch vorhanden
- IAM: `OrderFlow-EC2-S3Reader-Role`
- IAM: `OrderFlow-S3-ReadOnly-Policy`
- AWS Budget: bestehendes Zero-Spend-Budget

### Kosten

- CloudFront Free-Plan laut AWS-Konsole: $0/Monat.
- S3: Nutzungsabhängige Gebühren möglich.
- Aktuelle Gesamtkosten: Nicht erneut geprüft.
- Budget-Alerts sind keine automatische Kostensperre.

### Git-Status

Noch zu überprüfen: Änderungen committen und nach GitHub pushen.

### Offene Aufgaben

- Cache-Control-Header für HTML und gehashte Assets optimieren.
- AWS CLI mit sicherer Anmeldung konfigurieren.
- Deployment später automatisieren.
- DNS, Route 53 und ACM lernen.
- CloudWatch und CloudTrail kennenlernen.
- Kosten und nicht mehr benötigte Ressourcen prüfen.
- Phase-1-Architekturdiagramm und README fertigstellen.

### Nächste Aktion

AWS CLI v2 kennenlernen und ein sicheres S3-Deployment über `aws s3 sync` vorbereiten.
