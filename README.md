# MoneyFlow-clickable-demo

First clickable demo of MoneyFlow.

All companies, amounts, dates and letters in it are invented sample data. No AI runs inside it and it sends nothing anywhere: the answers on the AI page are put together by code from the sample data.

## Open it

Download the repository (**Code**, then **Download ZIP**), unpack it, and open `index.html` with a double click in Chrome or Edge. It is one file and works offline.

## Keys

- **R**: start again. It plays the opening and resets the letters and the unsorted items.
- **H**: hide or show the review bar at the bottom (Forest, Royal, Start again, Phone view).
- **Arrow keys**: move along the weeks of a chart or the rows of the transaction list. **Enter** opens the selected one, **Esc** closes it.

## Change it

`index.html` is a built file, so don't edit it by hand: the next build overwrites it. Edit the parts in `source/src`, then run this in the main folder (it needs [Node.js](https://nodejs.org), nothing else):

```
node source/build.mjs
```

| File in `source/src` | What it holds |
|---|---|
| `data.js` | The sample company, accounts, invoices, transactions, partners and letters. Every total on the screens is added up from here. |
| `pages.js` | The screens: Home, Money, Debts, Cash-flow, Partners, Settings |
| `ai.js` | The AI page: conversations and reports |
| `pack.js` | The Excel and CSV files for the accountant |
| `main.js` | The frame: language, side tab bar, side panel, moving between pages, review bar |
| `water.js` | The water behind the charts |
| `tokens.css` | The colours of both palettes, light and dark |
| `base.css`, `pages.css` | The look of the frame and of the screens |

## Fonts

Instrument Sans and Chivo Mono, both under the SIL Open Font License. The licence texts are in `source/fonts`.
