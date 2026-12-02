// Od tylu Lubianych perfum w grupie centrum zainteresowania jest wiarygodne.
const MIN_LIKED_FOR_RELIABLE_CENTRE = 3;

// Cosinus, od ktorego dwie perfumy uznajemy za "bardzo bliskie" (p95 najblizszego sasiada z innej marki).
const VERY_CLOSE_COSINE = 0.9015;

// Perfumy, ktorych cosinus do pierwszego i drugiego najblizszego srodka podrodziny rozni sie
// o mniej niz ta wartosc, sa "graniczne" i licza sie do obu podrodzin.
const BORDERLINE_MARGIN = 0.03;

// Blind Buy Guard, powody oceny: akordy do rangi REASONS_ACCORD_MAX_RANK uznajemy za wyrazne; akord jest "znany",
// gdy ma go wyrazny co najmniej REASONS_ACCORD_KNOWN_MIN_LIKED Lubianych uzytkownika, a "nowy", gdy nie ma go zaden.
// Pokazujemy najwyzej REASONS_MAX_ACCORDS akordow z kazdej grupy.
const REASONS_ACCORD_MAX_RANK = 3;
const REASONS_ACCORD_KNOWN_MIN_LIKED = 2;
const REASONS_MAX_ACCORDS = 3;

// Blind Buy Guard, powody oceny: informacja o plci perfum pojawia sie, gdy uzytkownik ma co najmniej
// REASONS_GENDER_MIN_LIKED Lubianych, a perfum tej samej plci co kandydat jest wsrod nich nie wiecej niz
// REASONS_GENDER_MAX_SHARE (unisex nie wywoluje informacji). Nie zmienia poziomu ryzyka.
const REASONS_GENDER_MIN_LIKED = 5;
const REASONS_GENDER_MAX_SHARE = 0.2;

// Odkrywanie AI: najwyzej tyle sekcji (po jednej na centrum zainteresowania) i tyle perfum w sekcji.
const DISCOVER_MAX_SECTIONS = 6;
const DISCOVER_PER_SECTION = 30;

// Dla kazdego centrum pobieramy tyle razy wiecej kandydatow niz miejsc w sekcji, bo czesc z nich
// zostanie przypisana do innej sekcji (perfumy trafiaja tam, gdzie jest najblizej centrum).
const DISCOVER_OVERFETCH_FACTOR = 3;

// Odkrywanie AI: ile Lubianych perfum pokazujemy w opisie sekcji ("Bo lubisz: ...").
const DISCOVER_BASED_ON_COUNT = 3;

// Odkrywanie AI: jak dlugo wynik uzytkownika zostaje w pamieci serwera (zmiana polki uniewaznia go wczesniej).
const DISCOVER_CACHE_TTL_MS = 30 * 60 * 1000;

// Onboarding: ile perfum uzytkownik musi wskazac (minimum z dokumentacji) i ile najwyzej w jednym zadaniu.
const ONBOARDING_MIN_LIKED = 3;
const ONBOARDING_MIN_DISLIKED = 1;
const ONBOARDING_MAX_LIKED = 20;
const ONBOARDING_MAX_DISLIKED = 20;

// Statystyki polki: ile pozycji pokazujemy w zestawieniach nut (najczestsze i ulubione).
const SHELF_STATS_TOP_NOTES = 10;

// Smart Matching: ograniczenia ciala zadania.
// Najwyzej tyle pozycji w jednej liscie warunkow (nuty lub akordy, osobno dla include i exclude).
const MATCH_MAX_CONDITIONS = 10;
const MATCH_MAX_BRANDS = 20;
const MATCH_MAX_OFFSET = 10000;

// Sila akordu -> najnizsza pozycja w perfumach (accord_rank 1-5), na ktorej akord jeszcze sie liczy.
const MATCH_ACCORD_MAX_RANK = { dominant: 1, clear: 3, background: 5 };

// Smart Matching: wielkosc strony wynikow i progi poziomow podobienstwa (cosinus).
// Poziom "bardzo bliski zamiennik" to VERY_CLOSE_COSINE (wyzej w tym pliku).
const MATCH_PAGE_SIZE = 20;
const MATCH_CLOSE_COSINE = 0.842;
// Dolna granica poziomu "podobny kierunek" (p50 rozkladu najblizszych sasiadow z innej marki).
const MATCH_SIMILAR_COSINE = 0.8;
// Ponizej tej wartosci perfumy nie sa pokazywane w ogole. Miedzy MATCH_MIN_COSINE a MATCH_SIMILAR_COSINE
// wynik ma poziom "loose" (luzne podobienstwo). Wartosc wybrana z pomiaru na probie 200 perfum:
// przy 0,70 okolo 85% perfum ma co najmniej jeden zamiennik z innej marki (przy 0,80 tylko okolo 42%).
const MATCH_MIN_COSINE = 0.7;

module.exports = {
    MIN_LIKED_FOR_RELIABLE_CENTRE,
    VERY_CLOSE_COSINE,
    BORDERLINE_MARGIN,
    REASONS_ACCORD_MAX_RANK,
    REASONS_ACCORD_KNOWN_MIN_LIKED,
    REASONS_MAX_ACCORDS,
    REASONS_GENDER_MIN_LIKED,
    REASONS_GENDER_MAX_SHARE,
    DISCOVER_MAX_SECTIONS,
    DISCOVER_PER_SECTION,
    DISCOVER_OVERFETCH_FACTOR,
    DISCOVER_BASED_ON_COUNT,
    DISCOVER_CACHE_TTL_MS,
    ONBOARDING_MIN_LIKED,
    ONBOARDING_MIN_DISLIKED,
    ONBOARDING_MAX_LIKED,
    ONBOARDING_MAX_DISLIKED,
    SHELF_STATS_TOP_NOTES,
    MATCH_MAX_CONDITIONS,
    MATCH_MAX_BRANDS,
    MATCH_MAX_OFFSET,
    MATCH_ACCORD_MAX_RANK,
    MATCH_PAGE_SIZE,
    MATCH_CLOSE_COSINE,
    MATCH_SIMILAR_COSINE,
    MATCH_MIN_COSINE,
};