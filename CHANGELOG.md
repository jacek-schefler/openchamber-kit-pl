# Historia zmian

## 0.5.0

- Panel zgłoszony jako mobilny (`panel.mobile`): dostępny jako karta w szufladzie obszaru roboczego na telefonie.
- Układ na około 360 px: pasek statystyk z miękkim zawijaniem etykiet zamiast ucinania, powiększone celowniki dotykowe i zawsze widoczne przyciski odpinania zarówno w panelu, jak i w Work Status.
- Podgląd (`bun run preview`) dodaje zrzuty przy 360 px z emulacją dotyku; rama testowa dostaje znacznik viewport, by odwzorować prawdziwy panel.

## 0.4.0

- Polska adaptacja forku: panel, sekcja Work Status i komunikaty o błędach po polsku.
- `lang="pl"` w obu ramkach, nazwa panelu `mise PL` i tytuł sekcji `Przypięte zadania mise`.
- Identyfikator rozszerzenia `mise-inspector` bez zmian — istniejące przypięcia zostają.
- Instalacja z forku: `https://github.com/jacek-schefler/openchamber-kit-pl.git#mise-inspector`.
- Logika inspekcji, tryb bezpieczny i limity bez zmian względem 0.3.0.

## 0.3.0

- Pierwsze publiczne wydanie, instalowalne z `https://codeberg.org/brahn/openchamber-kit.git#mise-inspector`.
- Identyfikator rozszerzenia zmieniony na `mise-inspector` (wcześniej `mise`). Należy usunąć kopię zainstalowaną pod starym identyfikatorem i dodać ponownie; przypięcia utworzone pod starym identyfikatorem nie przechodzą.

## 0.2.0

- Inspekcja projektów mise poza git: folder w katalogu domowym, którego główny katalog ma własną konfigurację mise, np. folder roboczy z kilkoma repozytoriami.

## 0.1.0

- Panel z zadaniami, narzędziami i łańcuchem konfiguracji; przypięte zadania w panelu i w Work Status.
- Każdy odczyt w trybie bezpiecznym mise, z osobnymi stanami dla odrzuconej konfiguracji, braku mise, folderów, których nie można sprawdzić, oraz częściowych błędów.
