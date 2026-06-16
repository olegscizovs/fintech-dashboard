# Sicheres FinTech Full-Stack-Dashboard

Ein professionelles Finanztelemetrie-Dashboard, entwickelt mit **Next.js 15**, **TypeScript** und **Prisma**. Es bietet ein vollständig lokalisiertes Transaktionsmanagement, dynamische Diagramme, kryptografische PDF-Kontoauszugsexporte und einen clientseitig mit AES-GCM verschlüsselten Notizen-Tresor.

---

## Hauptmerkmale

*   📊 **Finanztelemetrie-Visualisierung**: Dynamische Flächendiagramme, die das Gesamtguthaben sowie Einnahmen und Ausgaben über anpassbare Datumsbereiche darstellen.
*   🔒 **Client-seitig verschlüsselter Notizen-Tresor**: Ein privates Notizbuch, das im Browser mittels AES-GCM (256-Bit) verschlüsselt wird. Die Schlüsselableitung erfolgt dynamisch via PBKDF2 (100.000 Iterationen) aus Ihrem Passwort.
*   🌐 **Umfassende Lokalisierung**: Dynamische Übersetzungs- und Formatunterstützung für vier Sprachen (Deutsch, Englisch, Spanisch, Russisch), drei Hauptwährungen (EUR, USD, GBP) und anpassbare Datumsformate (TT/MM/JJJJ vs. JJJJ/MM/TT).
*   📋 **Hauptbuch-CRUD-Operationen**: Ein vollständig paginiertes Transaktionsbuch mit Inline-Bearbeitung, Bereinigung von Eingabekategorien (Schutz vor RTL-Override und Steuerzeichen) und Echtzeitsuche.
*   📄 **Kryptografische PDF-Kontoauszüge**: Exportiert monatliche Transaktionsberichte als PDF, inklusive digitaler Signatur zur Überprüfung der Datenintegrität.
*   💾 **Hybride DB-Architektur**: Verwendet PostgreSQL (via Prisma) in der Produktion und bietet ein automatisches, nahtloses Fallback auf lokale JSON-Datenbankdateien für die lokale Entwicklung.
*   ⚙️ **Testdaten-Generator**: Generierung von Demo-Finanzdaten auf Knopfdruck sowie Funktionen zum vollständigen Zurücksetzen des Hauptbuchs.

---

## Tech-Stack

*   **Framework**: Next.js 15 (App Router, Turbopack)
*   **Programmiersprache**: TypeScript
*   **Datenbank ORM**: Prisma (PostgreSQL mit Fallback auf lokale JSON-Dateien)
*   **UI & Icons**: Lucide React
*   **Diagramme**: Recharts
*   **PDF-Generierung**: jsPDF & jsPDF-AutoTable
*   **Testing**: Jest & Testing Library

---

## Erste Schritte

### Voraussetzungen

Stellen Sie sicher, dass **Node.js** (v18+) und **pnpm** installiert sind.

### Installation

1. Klonen Sie das Repository:
   ```bash
   git clone git@github.com:olegscizovs/fintech-dashboard.git
   cd fintech-dashboard
   ```

2. Installieren Sie die Abhängigkeiten:
   ```bash
   pnpm install
   ```

3. (Optional) Prisma-Datenbankschema initialisieren (falls PostgreSQL genutzt wird):
   ```bash
   pnpm prisma db push
   ```
   *Hinweis: Wenn keine PostgreSQL-Verbindung konfiguriert ist, weicht die Anwendung automatisch auf die lokalen JSON-Dateien (`src/lib/transactions-db.json` und `src/lib/notes-db.json`) aus.*

---

## Ausführen der Anwendung

### Entwicklungsserver

Starten Sie den lokalen Entwicklungsserver mit Hot Module Replacement (HMR):
```bash
pnpm run dev
```
Öffnen Sie [http://localhost:3000](http://localhost:3000) im Browser.

### Produktions-Build

Erstellen und starten Sie den optimierten Produktions-Build:
```bash
pnpm run build
pnpm start
```

---

## Tests ausführen

Das Projekt nutzt Jest für Unit- und Integrationstests.

Führen Sie alle Tests aus:
```bash
pnpm test
```

---

## Benutzerhandbuch

### 1. Transaktionen verwalten
*   Nutzen Sie das horizontale Formular oben auf der Seite **Transaktionen**, um Kategorien, Beträge und Daten einzutragen.
*   Filter für Suchbegriffe, Datumsbereiche und Monate ermöglichen die gezielte Analyse Ihrer Telemetriedaten.
*   Klicken Sie auf das **Stift-Icon**, um einen Eintrag direkt inline zu bearbeiten, oder auf das **Mülleimer-Icon** (gefolgt von Bestätigen/Abbrechen), um Einträge zu entfernen.

### 2. Verschlüsselter Notizen-Tresor
*   Klicken Sie in der Seitenleiste auf das **Notizen-Icon**, um den Tresor zu öffnen.
*   Sie werden aufgefordert, ein Passwort festzulegen oder einzugeben.
*   Alle Notizen werden direkt im Browser verschlüsselt. Die Anwendung speichert im lokalen Speicher ausschließlich den verschlüsselten String (`salt:iv:ciphertext`). **Sollten Sie Ihr Passwort vergessen, können die Notizen nicht wiederhergestellt werden.**

### 3. PDF-Export
*   Navigieren Sie zum Tab **Exportieren**.
*   Wählen Sie das gewünschte Jahr aus und aktivieren Sie die Monate, die Sie exportieren möchten.
*   Klicken Sie auf **Ausgewählte Monate exportieren**, um das fertige PDF-Dokument herunterzuladen. Die integrierte Signatur garantiert die Authentizität der exportierten Daten.





-
--
---
----
ENGLISH
----
---
--
-





# Secure FinTech Full-Stack Dashboard

A banking-grade financial telemetry dashboard built with **Next.js 15**, **TypeScript**, and **Prisma**. It features fully localized transaction management, dynamic charts, cryptographic PDF statement exports, and a client-side AES-GCM encrypted notes vault.

---

## Key Features

*   📊 **Financial Telemetry Visualization**: Dynamic area charts depicting aggregate balances, incomes, and expenses over customizable date bounds.
*   🔒 **Client-Side Encrypted Notes Vault**: Private notepad cryptographically locked on the client side using AES-GCM (256-bit) with keys derived dynamically via PBKDF2 (100,000 iterations).
*   🌐 **Comprehensive Localization**: Dynamic translation and format support for four locales (English, German, Spanish, Russian), supporting three major currencies (USD, EUR, GBP) and adjustable date formats (DD/MM/YYYY vs. YYYY/MM/DD).
*   📋 **Ledger CRUD Operations**: Fully paginated transactional ledger with inline editing, category sanitization (RTL override & control character prevention), and instant search.
*   📄 **Cryptographic PDF Statements**: Instant ledger exports with digital signature verification to ensure the integrity of the downloaded data.
*   💾 **Hybrid DB Architecture**: Uses Postgres (via Prisma) in production environments with automatic, seamless fallback to localized, atomic JSON file databases for local-only development.
*   ⚙️ **Mock Data Engine**: On-demand mock telemetry generation and single-click ledger wiping controls.

---

## Tech Stack

*   **Framework**: Next.js 15 (App Router, Turbopack)
*   **Language**: TypeScript
*   **Database ORM**: Prisma (PostgreSQL fallback to local atomic JSON files)
*   **UI & Iconography**: Lucide React
*   **Charts**: Recharts
*   **PDF Generation**: jsPDF & jsPDF-AutoTable
*   **Testing**: Jest & Testing Library

---

## Getting Started

### Prerequisites

Make sure you have **Node.js** (v18+) and **pnpm** installed.

### Installation

1. Clone the repository:
   ```bash
   git clone git@github.com:olegscizovs/fintech-dashboard.git
   cd fintech-dashboard
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. (Optional) Initialize the Prisma schema if utilizing PostgreSQL:
   ```bash
   pnpm prisma db push
   ```
   *Note: If no database connection string is provided, the application will automatically fall back to local file storage (`src/lib/transactions-db.json` & `src/lib/notes-db.json`).*

---

## Running the Application

### Development Server

Start the development server with Hot Module Replacement (HMR):
```bash
pnpm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

Create an optimized production build:
```bash
pnpm run build
pnpm start
```

---

## Running Tests

The project uses Jest for unit and integration testing.

Run all tests:
```bash
pnpm test
```

---

## User Guide

### 1. Managing Transactions
*   Use the horizontal form at the top of the **Transactions** page to enter categories, amounts, and dates.
*   Filters for search query, date ranges, and months allow you to zoom in on telemetry slices.
*   Click the **Edit** icon to update a record inline or **Delete** (followed by Check/Cancel buttons) to remove records.

### 2. Encrypted Notes Vault
*   Click the **Notes** icon in the sidebar to open the secure notes vault.
*   You will be prompted to set or enter an encryption passphrase.
*   All data is encrypted in-browser using your passphrase. The server and local JSON storage only ever see the base64-encoded encrypted string (`salt:iv:ciphertext`). **If you forget your passphrase, the notes cannot be recovered.**

### 3. PDF Document Export
*   Navigate to the **Export** tab.
*   Select the year and check/uncheck individual months to prepare your statement.
*   Click **Export Selected Months** to download a compiled PDF. The signature block on the statement ensures data authenticity.
