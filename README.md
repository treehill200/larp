# LARP Academy

Larping, in the internet sense: pretending online that you know about something you don't.
Pick a skill, read four short cards, survive eight follow-up questions, and get a certificate
that proves nothing.

Open `index.html` in a browser. There is no build step and nothing to install. Progress stays
in your browser (`localStorage`).

## The skills

| Skill | You can play with |
|---|---|
| Formula 1 | An undercut: tyre wear against warm-up time |
| Wine | Acid, tannin and body, and the grape they point to |
| Coffee | Grind and water on the brewing control chart |
| Film | A dolly zoom you can drag |
| Startups | Default alive or default dead |
| Philosophy | The Ship of Theseus, one plank at a time |
| Matcha | A bowl that goes thick, thin or lumpy |
| DJing | Two tracks to beatmatch, with sound |
| Watches | One second, cut up by each kind of movement |
| Run club | Your pace against the first two-hour marathon |

Every card links to the pages it was written from, with the date they were checked. The full
list is on the Sources page. The demos are simplified models and say so.

## Adding a skill

1. Copy a file in `skills/` and change its contents.
2. Add a `<script>` line for it in `index.html`, next to the others.

That's all. The stack shows the selected skill and the next four, however many there are.

```js
LARP.add({
  id: 'wine', name: 'Wine', as: 'someone who knows wine', checked: '28 Dec 2026',
  hook: 'One line for the front of the stack.',
  sources: [['Label', 'https://…']],
  lessons: [{ title, body: ['…', '…'], terms: [['Term', 'Meaning']], say, avoid, src: [0], demo }],
  quiz: [{ ctx, q, a: ['The right answer', 'wrong', 'wrong', 'wrong'], why }]
});
```

- The right answer always goes first in `a`. The app shuffles them.
- `src` lists positions in `sources`. `demo` (a name from `demos.js`) and `ctx` are optional.
- Don't put a hyphen in `id`. It's used in page addresses such as `#wine-2`.
- Skip medicine, law, money advice and mental health. Bluffing there can hurt someone.

`research/scrape.py` fetches a list of pages and pulls out their text to write from. The list
used so far is `research/pages.txt`. The fetched text isn't kept here,
because it belongs to the sites it came from.

```
pip install trafilatura
cd research && python3 scrape.py pages.txt
```

These go out of date quickest: Formula 1, Film and Startups, then the marathon record in Run club,
the 2026 prices in Matcha, the Rolex news in Watches and the DJ Mag poll in DJing.

## Files

- `app.js`: pages, questions, saved progress
- `demos.js`: the interactive demos, one per skill
- `app.css`: layout, and the day and night themes, which follow your system setting
- `glass/`: the glass edge and background pictures, and the scripts that draw them
- `fonts/`: Instrument Sans (SIL Open Font License)
