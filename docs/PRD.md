# Skill Master – PRD

Stan na 2026-12-17, kod `main` z 2026-12-08 (`0e486af`) · autor: Dremaus · szkic do przeglądu

## Cel produktu i zakres

Skill Master to katalog i instalator skilli, czyli gotowych instrukcji dla agentów AI. Jedno polecenie znajduje skill i instaluje go w Claude Code, Codeksie, Cursorze i innych programach. Każde źródło ma zapisaną dokładną wersję.

**Problem:** skille są w dziesiątkach repozytoriów, mają różne licencje i zmieniają się bez ostrzeżenia. Każdy program trzyma je w innym folderze.

**Poza zakresem:** uruchamianie kodu skilli, gwarancja ich bezpieczeństwa, płatny sklep, konta użytkowników, pisanie skilli za autorów.

## Użytkownicy i role

| Użytkownik | Czego potrzebuje | Dostęp |
| --- | --- | --- |
| Programista używający agentów AI | Znaleźć i zainstalować sprawdzony skill | Publiczne repozytorium, terminal |
| Produkty Dremaus Lab | Stały zestaw skilli; eKreator czyta je bezpośrednio | Lokalna kopia |
| Autor skilli | Zgłosić źródło | Pull request |
| Właściciel | Aktualizować katalog i oceniać źródła | Repozytorium |

## Wymagania funkcjonalne

| ID | Wymaganie | Kryterium akceptacji | Stan |
| --- | --- | --- | --- |
| FR-01 | Katalog | Nazwa, opis, źródło, licencja i tagi każdego skilla | zrobione – 2218 skilli z 25 źródeł |
| FR-02 | Wyszukiwanie | Wyniki od najtrafniejszych, filtr źródła i tagu, wyjście JSON | zrobione |
| FR-03 | Instalacja i usuwanie | Podgląd bez zmian; usuwa tylko to, co sam zainstalował | zrobione |
| FR-04 | Wiele programów | 10 miejsc docelowych, globalnie lub w projekcie | zrobione |
| FR-05 | Stałe wersje źródeł | Ten sam plik blokady daje te same skille | zrobione |
| FR-06 | Rejestr skills.sh | Wyszukiwanie na żywo, gdy w katalogu czegoś brakuje | zrobione |
| FR-07 | Aktualizacja katalogu | Przegląd zmian w źródłach i nowa wersja | częściowo – odświeżenie czeka w [PR 6](https://github.com/Dremaus/Skill-Master/pull/6) |
| FR-08 | Ostrzeżenie przed skryptami | Przed instalacją widać, że skill zawiera skrypty (488 pozycji) i jaką ma licencję | częściowo – widać w poleceniu `info`; instalacja nie ostrzega |
| FR-09 | Wykrywanie podejrzanych instrukcji | Skan przed dodaniem źródła: ukryte znaki, pobieranie i uruchamianie kodu, wysyłka danych | nie zaczęte (propozycja) |
| FR-10 | Zestawy | Jedno polecenie instaluje np. 10 skilli do stron lub testów | nie zaczęte (propozycja) |
| FR-11 | Aktualizacja zainstalowanych | Pokazuje, które skille mają nowszą wersję i co się zmieniło | nie zaczęte (propozycja) |

## Wymagania niefunkcjonalne

| ID | Wymaganie | Stan |
| --- | --- | --- |
| NFR-01 | Node 20+ i git, bez innych zależności | zrobione |
| NFR-02 | Program kopiuje skille i nigdy nie uruchamia ich kodu | zrobione |
| NFR-03 | Licencja i autor zachowane | zrobione; część źródeł, m.in. Anthropic i OpenAI, nie ma rozpoznanej licencji |
| NFR-04 | Liczby w opisie powstają z katalogu | częściowo – sekcja automatyczna tak, reszta opisu nadal pisze „2,000+” |

## Rola asystenta Versus

Versus może później podpowiadać właściwy skill. Dziś nie ma takiej funkcji i nie jest potrzebna, bo wystarcza wyszukiwarka. Skille `dremaus` i `dremaus-ops` (162 pozycje) służą do pracy nad produktami.

## Dane i prawo

- Program nie zbiera danych użytkowników. Wyszukiwanie w skills.sh wysyła treść zapytania do tego serwisu.
- Skille bez znanej licencji są pobierane z oryginału i nie są kopiowane do repozytorium.
- Kod na licencji MIT.

## Technologia

Node bez zależności, pliki `sources.json`, `sources.lock.json` i `catalog/`.

## Mierniki

Produkt jest bezpłatny. Propozycja: traktować go jako zaplecze i wizytówkę, bez sprzedaży.

| Miernik | Cel (propozycja) |
| --- | --- |
| Aktualizacja katalogu | raz w miesiącu |
| Instalacja pierwszego skilla według opisu | poniżej 3 minut |
| Osoby z zewnątrz, które zgłosiły problem lub źródło | 5 w kwartale |
| Nieprzejrzane źródło w katalogu | 0 |

## Ryzyka

| Ryzyko | Co robimy |
| --- | --- |
| Złośliwy skill w zaufanym katalogu | Stałe wersje, przegląd zmian, skan (FR-09) |
| Cudza treść bez licencji | Tylko pobieranie z oryginału, usunięcie na prośbę autora |
| Za dużo skilli, za mało wskazówek | Krótkie zestawy zamiast kolejnych źródeł |
| Producenci dodadzą własne katalogi | Utrzymywać małym kosztem |

## Etapy

1. **Teraz:** przejrzeć PR 6, ujednolicić liczby w opisie.
2. **Bezpieczeństwo:** ostrzeżenie o skryptach i skan źródeł (FR-08, FR-09).
3. **Zestawy** dla najczęstszych zadań (FR-10).
4. **Dalej tylko utrzymanie**, chyba że pojawią się użytkownicy z zewnątrz.

## Otwarte pytania

| Pytanie | Kto decyduje |
| --- | --- |
| Produkt dla innych czy zaplecze własnych projektów? | właściciel (propozycja: zaplecze) |
| Czy zostawić źródła bez licencji? | właściciel |

## Źródła

`README.md`, `CHANGELOG.md`, `NOTICE.md`, `docs/ARCHITECTURE.md`, lista PR-ów z 2026-12-17.
