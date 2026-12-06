# Cipher Lab

An interactive page for three ways of changing text: Caesar, Atbash and Base64.
You type a message, choose a method, and the page shows the result together with
every single step it took to get there.

Two pages:

- **index.html** - the lab: the message form, the result, the step-by-step table,
  and an explanation of how each of the three methods works.
- **compare.html** - the three methods side by side in a table, a box where the
  same sentence is run through all three at once, and a short guide to which one
  to use.

## How to run it

There is no build step and no server. Unzip the folder, then open `index.html` in
any browser (double click it). Everything works offline, including the step table.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | The lab page: header, hero, form, step table, explanations. |
| `compare.html` | The comparison page: table, live three-way example, guide. |
| `style.css` | Every colour, background, border, space, size and animation. |
| `script.js` | The three methods, the step builders and the button wiring. |
| `logo.svg` | The header mark. |

## The three methods

- **Caesar** moves every letter a chosen number of steps along the alphabet and
  wraps around at Z. The shift (1-25) is the key.
- **Atbash** swaps each letter with the one the same distance from the other end
  of the alphabet: A-Z, B-Y, C-X. No key, and the same rule undoes it.
- **Base64** turns the text into bytes and rewrites every 3 bytes as 4 characters
  from a 64-character table. It is an encoding, not a cipher: it hides nothing.

The step table follows whichever method is chosen. Caesar and Atbash show one row
per letter, Base64 shows one row per group of three bytes.

## Notes

- Only plain HTML, CSS and JavaScript. No frameworks, no libraries, no network
  requests.
- The page prints your own text back into the step table, so `escapeHtml` runs
  first; typing `<b>` cannot break the layout.
- The step table stops at 80 rows on very long messages, and says so underneath.

## Authors

Yousef Mohamed Elsayed - Shahd Elshahat Gamal
