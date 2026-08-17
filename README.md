# LARP Academy 🪪

A playful learning app built around the internet-slang sense of **"LARPing"** — pretending
online that you know or have experienced something you don't. Instead of teaching you to
deceive people, LARP Academy hands you *just enough real, accurate knowledge* to join a
conversation — and bets that you'll actually start to like the subject.

**The loop:** pick a skill → breeze through a few bite-sized lessons → pass a challenge quiz
→ collect a (wholly unofficial, tongue-in-cheek) credential → bank XP → collect more skills.

## The catalog (v1)

| Code | Skill | Level | Category |
|------|-------|-------|----------|
| `WINE-101` | Wine Snob | Beginner | Lifestyle |
| `BREW-101` | Specialty Coffee Nerd | Beginner | Lifestyle |
| `FILM-201` | Film Buff | Intermediate | Culture |
| `GRID-101` | Formula 1 Fan | Intermediate | Sports |
| `SEED-404` | Startup Founder | Intermediate | Business |
| `PHIL-301` | Philosophy Bro | Advanced | Culture |

Every lesson follows the same shape: the core concept, key **terms** with pronunciations,
a *"how to drop it in conversation"* line, and a **pitfall** that separates a real bluffer
from someone about to get caught.

## What's here

- `index.html` — the entire app. Self-contained: no build step, no dependencies, no network.
  Open it in a browser and it just runs.

## Design

- **Aesthetic:** a tongue-in-cheek "certification mill" — the payoff of each course is a
  stamped, collectible credential card ("Passed · Not Vetted").
- **Type:** heavy grotesque display + a monospace for credential codes (`WINE-101`), which
  carries the forum/terminal internet-culture voice.
- **Themes:** full light + dark support (respects your OS setting; toggle in the top bar).
- **Persistence:** XP and earned credentials are saved to `localStorage` — progress survives
  a refresh. There's no account and nothing leaves your browser.

## Guardrails

This is a **comedy about online expertise**, and the app says so up front. The lesson content
is written to be genuinely accurate, but the "credentials" are a joke. It deliberately avoids
domains where faking expertise can hurt someone — medicine, law, finance, mental health — in
favor of low-stakes lifestyle and culture topics.

## Running it

```
open index.html      # macOS
# or just double-click the file, or drag it into any browser
```

## Roadmap ideas

- More skills (Art Critic, Fashion Historian, Music Producer, Fine-Dining Critic…)
- Shareable credential images
- A "final boss" mixed quiz that draws from every skill you've certified in
- Streaks and daily challenges
