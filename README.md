# sara gold

My personal portfolio site. Plain HTML, CSS and a little JavaScript, no build step.

Open `index.html` in a browser to view it locally.

## Structure

- `index.html` is the home page. Each project is a card on the spinning work wheel that links to its case study.
- `work/*.html` holds one case study page per project.
- `style.css` styles every page. Colors and fonts are at the top.
- `script.js` powers the name that reacts to the cursor.

## Editing the case studies

- The Process, Outcome and What I Learned text is draft copy. Edit it in your own words.
- Image slots are `<div class="shot-slot">` elements. Put images in an `images/` folder and swap each slot for
  `<img src="../images/your-image.jpg" alt="what the image shows" />`.
- To show an image on a home page card, replace the plant `<svg>` inside its `.specimen-plate` in `index.html` with an `<img>`.

