ZWROTY — FILMBANDIT.STUDIO (Instrukcja wrzucenia na Netlify)
============================================================

1. Wrzuć zawartość tego folderu do nowego repozytorium na GitHubie (np. filmbandit-zwroty).
   WAŻNE: Nie wrzucaj przez samo "drag & drop" na Netlify, bo wtedy nie włączy się funkcja serwerowa AI (netlify/functions/ai.js). Połącz repo GitHub w Netlify -> Add new site -> Import an existing project.

2. W ustawieniach strony na Netlify wejdź w:
   Site configuration -> Environment variables -> Add a variable:
   - GEMINI_API_KEY = (Twój klucz API z Google AI Studio — ten sam co w Dane FV)
   - AI_PIN = 1916  (opcjonalnie, domyślnie i tak jest 1916)

3. Kliknij Deploys -> Trigger deploy -> Deploy site.

Gotowe! Otwórz na iPhonie w Safari (lub Chrome na Androidzie) i dodaj na pulpit jako apkę PWA.
