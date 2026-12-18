Quote or Joke Generator

A simple website that shows random quotes of one author (Albert Einstein).
Press the dice button to get a new quote.

Features
- Quotes come from an API and are translated to Russian (free translation API, no key). If the translation does not work, the English quote is shown
- To get English quotes, set LANGUAGE to "en" in script.js
- Only quotes of one author are shown at a time
- Click on the author name (for example Albert Einstein) to get another quote of the same author
- Every author has at most 5 quotes (change MAX_QUOTES in script.js)
- A quote is never repeated. When the quotes of the author are finished, the screen shows "Все цитаты закончились."
- Click on the square button on the right to switch to the next author (for example Ali ibn Abi Talib). The same rules work for every author
- When the quotes are finished, the "Начать заново" button shows them again
- Hold the square button (or right click) to choose an author from a list
- Twitter button shares the quote
- Works on desktop and on phone
- Design is made from the Figma mockup "Quote Machine Generator"
- Figma design: https://www.figma.com/community/file/1479432337106303005/quote-machine-generator

API (free, no key needed)
- Translation: https://mymemory.translated.net (the free limit is about 5000 characters per day for each user)
- Quotes: https://dummyjson.com/quotes?limit=0 (the site groups the quotes by author)

Files
- favicon.svg - website icon (quote mark)

Technologies
HTML, CSS, JavaScript

Files
- index.html - page
- style.css - design
- script.js - code and API
- images/background.jpg - background picture
- favicon.svg - website icon
- qr/ - QR codes for the repository, the website and the Figma design

How to install
1. Download the project: git clone https://github.com/forsultandron-create/quote-joke-generator.git
2. Open the folder quote-joke-generator

How to run
Open index.html in a browser (internet is needed for the API).
Or in VS Code: right click on index.html and choose "Open with Live Server".

Website
https://forsultandron-create.github.io/quote-joke-generator/

Author
Student: [Your name], Group: [Your group]
