# Inspektor mise dla OpenChamber — wersja polska

Fork rozszerzenia [mise inspector](https://codeberg.org/brahn/openchamber-kit) autorstwa Briana Morina. Pokazuje, co [mise](https://mise.jdx.dev) stosuje w aktualnym projekcie — zadania, narzędzia i pliki konfiguracji, z których to pochodzi — w formie panelu-kafelka w prawym panelu OpenChamber. Przypięte zadania pojawiają się też w Work Status.

Cały interfejs i komunikaty o błędach są po polsku. Panel działa też na telefonie (jako karta w szufladzie obszaru roboczego), obok sekcji Work Status w zakładce Status. Identyfikator rozszerzenia (`mise-inspector`) oraz reguły inspekcji pozostają bez zmian, więc zapisane przypięcia i istniejąca instalacja zostają nienaruszone. Rozszerzenie nie wyświetla dat ani zegara, więc nie ma tu czego przenosić do strefy `Europe/Warsaw`.

![Inspektor mise w ciemnym motywie OpenChamber](docs/panel-dark.png)

Rozszerzenie tylko czyta. Każdy odczyt działa w trybie bezpiecznym mise, więc otwarcie niesprawdzonego projektu nie uruchomi jego konfiguracji. Nie ma przycisku Uruchom, wartości zmiennych środowiskowych nie są odczytywane, a rozszerzenie nie prosi o uprawnienia do czatu ani agenta.

## Instalacja

W OpenChamber otwórz **Ustawienia → Rozszerzenia**, wklej do pola **Folder, ZIP lub URL** i wybierz **Dodaj**:

```text
https://github.com/jacek-schefler/openchamber-kit-pl.git#mise-inspector
```

Okno zatwierdzania poprosi o **uruchomienie usługi lokalnej**, która wywołuje `mise` i `git`. Usługa czyta mise dla panelu, ponieważ odizolowany panel nie może sam uruchamiać programów.

Wymagania:

- OpenChamber 2.8.0 lub nowszy, na komputerze lub w wersji webowej;
- `mise` i `git` na maszynie, na której działa OpenChamber.

Aktualizacje przychodzą wraz z podniesieniem `version` — użyj **Aktualizuj** na karcie rozszerzenia.

## Co pokazuje

![Panel w pełnej szerokości w jasnym motywie](docs/panel-light-wide.png)

| Kafelek | Źródło | Co dostajesz |
| --- | --- | --- |
| Nagłówek | git | Nazwa projektu, gałąź i znaczniki podłączonego worktree, podfolderu lub projektu mise poza git |
| Statystyki | wszystkie odczyty | Liczba zadań, narzędzi i konfiguracji; brakujące narzędzia i niezaufane konfiguracje są oznaczone |
| Przypięte | magazyn rozszerzenia | Twoje przypięte zadania dla tego projektu; kliknięcie przechodzi do zadania |
| Zadania | `mise tasks ls --json` | Filtr, przypinanie i rozwinięcie zadania: źródło, aliasy, zależności i skrypt |
| Narzędzia | `mise ls --current --json` | Rozwiązana wersja, wersja żądana oraz czy narzędzie jest zainstalowane i aktywne |
| Łańcuch konfiguracji | `mise config ls --json`, `mise trust --show` | Każdy plik konfiguracji w kolejności wczytywania, jego położenie i zaufanie |

Kolorowa kropka przy każdej pozycji mówi, skąd pochodzi:

- **globalny:** `~/.config/mise` lub konfiguracja w katalogu domowym;
- **nadrzędny:** folder powyżej projektu;
- **projekt:** główny katalog projektu;
- **podfolder:** folder wewnątrz projektu;
- **inny:** gdziekolwiek indziej.

Panel podąża za projektem otwartym w OpenChamber. Każdy worktree jest sprawdzany i przypinany osobno. Po zakończeniu tury agenta panel czyta ponownie, więc zmiany w `mise.toml` pojawiają się bez odświeżania.

### Które foldery są sprawdzane

- **Repozytorium git.** Dowolny folder w drzewie roboczym, włącznie z podłączonym worktree.
- **Projekt mise poza git.** Folder w katalogu domowym, którego główny katalog ma własną konfigurację mise. Typowy przypadek: folder roboczy z zadaniami i kilkoma repozytoriami, który sam nie jest repozytorium. Główny katalog to najwyżej położony folder aż do katalogu domowego (bez niego), który ma dowolny z plików `mise.toml`, `.mise.toml`, `mise.local.toml`, `.mise.local.toml`, `mise/config.toml`, `.mise/config.toml`, `.config/mise.toml` lub `.config/mise/config.toml`.

  Sam katalog domowy, `~/.config` i `~/Library` nigdy nie są liczone.

W pozostałych miejscach panel mówi, że nie ma czego sprawdzić.

## Bezpieczeństwo

Konfiguracja mise może uruchamiać kod: szablony mogą wywoływać `exec()`, a sekcje `[env]`, hooki i opcje narzędzi mogą uruchamiać polecenia. Inspektor nigdy nie pozwala konfiguracji projektu tego zrobić.

**Jak uruchamiany jest mise.** Każde wywołanie startuje w czystym środowisku: tylko `PATH`, `HOME`, katalog tymczasowy i ustawienia lokalizacji pochodzą od OpenChamber, oraz:

| Ustawienie | Dlaczego |
| --- | --- |
| `MISE_SAFE=1` | Tryb bezpieczny |
| `MISE_AUTO_INSTALL=0` i przełączniki auto-instalacji | Odczyt nigdy nic nie instaluje |
| `MISE_YES=0` | mise nigdy nie odpowiada „tak" na własne pytania |

Ustawienia rozluźniające zaufanie, takie jak `CI` czy `MISE_TRUSTED_CONFIG_PATHS`, nie docierają do mise.

**Co robi tryb bezpieczny.** mise wczytuje konfigurację projektu bez jej uruchamiania:

- pomijane są `[env]`, `[vars]`, hooki, `_.source` i narzędzia `path:`;
- szablon wymagający `exec()` lub odczytu plików powoduje odrzucenie.

Gdy mise odrzuci konfigurację, odpowiedni kafelek pokazuje *Nie odczytano: tryb bezpieczny odrzucił tę konfigurację* wraz z komunikatem mise. Inspektor nigdy nie ponawia próby poza trybem bezpiecznym.

**Czego to nie obejmuje.** Tryb bezpieczny nie jest piaskownicą systemu operacyjnego — Twoja własna konfiguracja globalna (`~/.config/mise`) jest wykonywana jak w każdym innym wywołaniu mise. Usługa lokalna działa z uprawnieniami Twojego użytkownika, o czym mówi okno zatwierdzania.

**Co usługa odsyła.** Usuwa środowiska zadań, sekrety, ścieżki instalacji narzędzi i wszystkie wartości zmiennych, zanim odpowiedwie panelowi. Nigdy nie wywołuje `mise env`.

**Jak używa git.** Tylko `rev-parse` i `symbolic-ref`, które nie uruchamiają hooków repozytorium.

**Co jeszcze ogranicza.** Każdy proces jest uruchamiany bez powłoki i bez wejścia, każde wywołanie mise jest zatrzymywane po 8 sekundach lub 4 MB outputu, jednocześnie działają najwyżej cztery wywołania, a zatrzymane wywołanie jest pokazywane jako błąd — nigdy jako częściowe dane.

**Co jest zapisywane.** Tylko nazwy przypiętych zadań dla każdego katalogu projektu, w magazynie rozszerzenia OpenChamber na serwerze.

## Przetestowane

- **Tryb bezpieczny** na realnym mise 2026.11.0: projekty próbujące wszystkich sposobów uruchomienia kodu są czytane bez jego wykonania; szablon z `exec()` kończy się osobnym stanem błędu; bez trybu bezpiecznego te same konfiguracje zapisywałyby znaczniki.
- **Zakresy:** główny katalog i podłączony worktree są osobne, z własnymi zadaniami i przypięciami; folder roboczy poza git rozwiązuje się do głównego katalogu mise, a repozytorium w nim nadal jest katalogiem git; ścieżki względne, nieistniejące i niepowiązane są odrzucane.
- **Na żywo:** oryginał był instalowany w OpenChamber 2.8.0 desktop na macOS; panel i sekcja Work Status renderują się, a mise został znaleziony na ścieżce `PATH` usługi.
- **Wygląd:** ciemny i jasny motyw przy szerokościach 380, 440 i 920 px, w tym stany błędów.

## Uwagi

- **Znajdowanie mise.** Usługa dostaje tylko część środowiska OpenChamber. Jeśli `PATH` nie zawiera mise, usługa sprawdza zwykłe lokalizacje (Homebrew, `~/.local/bin`, `~/.local/share/mise/bin`, `~/.cargo/bin`), a panel mówi w stopce, że użyto znalezionej kopii.
- **Gdzie są przypięcia.** Przypięcia są zapisywane na serwerze OpenChamber, nie na urządzeniu.
- **Na telefonie.** Panel jest dostępny jako karta w szufladzie obszaru roboczego. Układ dostosowano do szerokości około 360 px: pasek statystyk nie ucina etykiet, a przyciski odpinania są zawsze widoczne i mają rozmiar dotykowy. Sekcja Work Status działa też osobno w zakładce Status.

## Rozwój

Ten folder to jeden mod w [openchamber-kit](https://github.com/bdmorin/openchamber-kit).

```sh
bun install
bun run check     # typecheck, testy (wymagają mise i git), build
bun run preview   # zrzuty ekranu wobec atrapy hosta
```

| Ścieżka | Zawiera |
| --- | --- |
| `src/service/` | Usługa lokalna: znajdowanie mise, walidacja katalogu, ograniczony runner, normalizacja wyników |
| `src/panel/`, `src/status/` | Dwie ramki |
| `src/client/` | Kod współdzielony przez ramki |
| `src/shared/types.ts` | Kontrakt między usługą a ramkami |
| `panel/`, `status/`, `service/` | Zbudowane pliki, które ładuje OpenChamber — są w repozytorium, bo instalacja nie buduje kodu |

Kod inspirowany modem mise-deck dla Herdr.

## Licencja

MIT — patrz [LICENSE](LICENSE). Oryginał © Brian Morin.
