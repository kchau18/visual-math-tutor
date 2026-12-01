# Unfold – visual math tutor (prototype)

Unfold turns math problems into 3D scenes that kids can see, turn and count.
Built for the BUS 659 AI startup pitch.

## What's in the prototype

- **Home:** the Unfold logo. The cube drops out of the word and unfolds. Below it, **Upload PDF** or **Try the sample workbook**.
- **My book:** after an upload, Unfold reads every page and sorts the book into sections, using the book's own "Pages Grouped by Skill" index when it has one (word problems, fractions, solving equations, measurement, and so on). Each section shows its pages, the word problems found on them, and which ones are **ready in 3D**.
- **3D lessons:** each problem plays step by step with narration and an equation that builds as it goes. Objects move in their own way: fish swim, apples fall from trees, marbles roll, kittens hop, coins spin down.
- **Type your own:** paste a one-step word problem from homework.
- **Practice:** + − × ÷ with any numbers and objects.

## How the AI fits in (and what's simulated)

In the full product, a parent or teacher uploads a textbook PDF. An AI model reads the page and writes a short **scene recipe** (operation, numbers, objects, steps), and the app builds the 3D scene from ready-made pieces. That way the visuals are always mathematically correct.

In this prototype:
- PDF reading and word-problem detection really run, using pdf.js in the browser. The sample workbook's 8 problems use saved recipes. Photo uploads show a note, since the full app would use AI to read photos.
- **Type your own** uses simple keyword rules in place of the AI model. It handles one-step problems with two numbers.

## Run it

It's plain HTML, CSS and JavaScript with no build step and no libraries.

- **Locally:** open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000.
- **Online (GitHub Pages):** go to **Settings → Pages** in the repo, set **Source** to "Deploy from a branch", choose `main` and `/ (root)`, and save. The site appears at `https://kchau18.github.io/visual-math-tutor/` after a minute or two.

## Files

```
index.html        page shell and navigation
css/styles.css    all styles (brand colors, 3D stage, layout)
js/engine.js      tiny CSS-3D engine: shapes, items, layouts, step player
js/lessons.js     + − × ÷ lessons (also reused by word problems)
js/word.js        textbook word problems, custom 2-step scenes, "type your own" parser
js/upload.js      reads an uploaded PDF and finds its word problems
js/app.js         home screen, lesson pages, word problem page, router
```

Problems are quoted from *Bridges in Mathematics Grade 3 Practice Book* (The Math Learning Center) for a class demo.
