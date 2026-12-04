"use client";

import { useMemo, useState } from "react";

type Round = { prompt: string; choices: string[]; answer: string; explain: string };
const CHAPTER_GAMES: Record<number, { title: string; intro: string; rounds: Round[] }> = {
  2: { title: "Document Structure Builder", intro: "Arrange the right HTML building blocks by solving each clue.", rounds: [
    { prompt: "Which declaration belongs at the very top of an HTML5 page?", choices: ["<!DOCTYPE html>", "<head>", "<body>", "<footer>"], answer: "<!DOCTYPE html>", explain: "The doctype declaration tells the browser to use HTML5 standards mode." },
    { prompt: "Which element wraps the complete HTML document?", choices: ["<section>", "<html>", "<main>", "<title>"], answer: "<html>", explain: "The html element is the root element containing head and body." },
    { prompt: "Where do metadata and the page title belong?", choices: ["<body>", "<main>", "<head>", "<article>"], answer: "<head>", explain: "The head contains metadata, links to resources and the document title." },
    { prompt: "Which element sets the text shown in the browser tab?", choices: ["<caption>", "<title>", "<h1>", "<label>"], answer: "<title>", explain: "The title element provides the document title shown in the browser tab." },
    { prompt: "Where does visible webpage content normally go?", choices: ["<body>", "<meta>", "<head>", "<doctype>"], answer: "<body>", explain: "Visible page content is placed inside the body element." }
  ]},
  3: { title: "Text Tag Challenge", intro: "Choose the right text element to format a webpage.", rounds: [
    { prompt: "Which element creates the most important heading?", choices: ["<h1>", "<h6>", "<p>", "<strong>"], answer: "<h1>", explain: "h1 is the highest-level heading." },
    { prompt: "Which element groups a paragraph?", choices: ["<br>", "<p>", "<img>", "<em>"], answer: "<p>", explain: "The p element represents a paragraph." },
    { prompt: "Which element indicates strong importance?", choices: ["<small>", "<strong>", "<mark>", "<sub>"], answer: "<strong>", explain: "Strong marks text as having strong importance." },
    { prompt: "Which element represents emphasized text?", choices: ["<em>", "<hr>", "<div>", "<pre>"], answer: "<em>", explain: "The em element marks stress emphasis." },
    { prompt: "Which element inserts a thematic break?", choices: ["<br>", "<hr>", "<span>", "<b>"], answer: "<hr>", explain: "The hr element represents a thematic break between paragraphs or sections." }
  ]},
  4: { title: "Link Navigator", intro: "Help visitors travel to the correct pages and destinations.", rounds: [
    { prompt: "Which attribute stores the destination of a link?", choices: ["src", "href", "alt", "target"], answer: "href", explain: "The href attribute specifies the URL a link points to." },
    { prompt: "Which element creates a hyperlink?", choices: ["<linkto>", "<a>", "<navlink>", "<url>"], answer: "<a>", explain: "The anchor element creates a hyperlink." },
    { prompt: "Which URL is commonly used to open an email link?", choices: ["https:", "mailto:", "image:", "file:"], answer: "mailto:", explain: "A mailto URL opens the user's email application." },
    { prompt: "A page in the same folder is linked with which kind of URL?", choices: ["Relative URL", "Only an IP address", "mailto URL", "A CSS selector"], answer: "Relative URL", explain: "Relative URLs describe a destination in relation to the current page." },
    { prompt: "Which attribute can open a link in a new tab?", choices: ["target=\"_blank\"", "href=\"_newtab\"", "open=\"new\"", "tab=\"yes\""], answer: "target=\"_blank\"", explain: "target=_blank requests that the linked resource open in a new browsing context." }
  ]},
  5: { title: "Image & Media Explorer", intro: "Pick the correct elements and attributes for accessible media.", rounds: [
    { prompt: "Which element embeds an image?", choices: ["<picturefile>", "<img>", "<media>", "<src>"], answer: "<img>", explain: "The img element embeds an image in the page." },
    { prompt: "Which attribute provides alternative text?", choices: ["title", "alt", "href", "name"], answer: "alt", explain: "Alternative text communicates image information when the image cannot be seen." },
    { prompt: "Which attribute gives the image file location?", choices: ["src", "alt", "controls", "poster"], answer: "src", explain: "The src attribute specifies the image resource URL." },
    { prompt: "Which element embeds video content?", choices: ["<movie>", "<video>", "<play>", "<mp4>"], answer: "<video>", explain: "The video element embeds a media player for video." },
    { prompt: "Which attribute displays built-in media controls?", choices: ["buttons", "controls", "playbar", "toolbar"], answer: "controls", explain: "The controls attribute asks the browser to show playback controls." }
  ]},
  6: { title: "List Builder Quest", intro: "Build clear lists using the correct HTML elements.", rounds: [
    { prompt: "Which element creates an unordered list?", choices: ["<ol>", "<ul>", "<li>", "<list>"], answer: "<ul>", explain: "ul represents an unordered list, usually displayed with bullets." },
    { prompt: "Which element creates a numbered list?", choices: ["<ul>", "<dl>", "<ol>", "<li>"], answer: "<ol>", explain: "ol represents an ordered list." },
    { prompt: "Which element represents each list item?", choices: ["<item>", "<li>", "<dt>", "<dd>"], answer: "<li>", explain: "li represents an item in a list." },
    { prompt: "Which list is best for steps that must be followed in order?", choices: ["Ordered list", "Unordered list", "Description list", "Navigation only"], answer: "Ordered list", explain: "An ordered list communicates a sequence or ranking." },
    { prompt: "Which element contains a description term?", choices: ["<dd>", "<dt>", "<li>", "<ol>"], answer: "<dt>", explain: "dt identifies a term or name in a description list." }
  ]},
  7: { title: "Table Detective", intro: "Solve table clues and place data in the right cells.", rounds: [
    { prompt: "Which element creates a table row?", choices: ["<td>", "<tr>", "<th>", "<table-row>"], answer: "<tr>", explain: "tr represents a row of cells in a table." },
    { prompt: "Which element represents a standard data cell?", choices: ["<td>", "<th>", "<tc>", "<cell>"], answer: "<td>", explain: "td represents a data cell." },
    { prompt: "Which element marks a header cell?", choices: ["<theadcell>", "<th>", "<header>", "<caption>"], answer: "<th>", explain: "th represents a header cell." },
    { prompt: "Which element provides a table's title or description?", choices: ["<caption>", "<summary>", "<title>", "<label>"], answer: "<caption>", explain: "caption provides a title or caption for a table." },
    { prompt: "Which attribute makes a cell span multiple columns?", choices: ["rowspan", "colspan", "spanrow", "columns"], answer: "colspan", explain: "colspan specifies how many columns a cell spans." }
  ]},
  8: { title: "Form Inspector", intro: "Help users enter information with suitable form controls.", rounds: [
    { prompt: "Which element groups controls for submitting information?", choices: ["<input>", "<form>", "<fieldset-only>", "<data>"], answer: "<form>", explain: "The form element represents a user-submittable form." },
    { prompt: "Which input type is designed for email addresses?", choices: ["type=\"mailbox\"", "type=\"email\"", "type=\"textmail\"", "type=\"address\""], answer: "type=\"email\"", explain: "The email input type provides email-oriented validation." },
    { prompt: "Which element associates a caption with a form control?", choices: ["<label>", "<caption>", "<legend>", "<span>"], answer: "<label>", explain: "A label identifies a form control and improves accessibility." },
    { prompt: "Which attribute connects a label to an input id?", choices: ["name", "for", "value", "action"], answer: "for", explain: "The label for attribute matches the input id." },
    { prompt: "Which button type submits a form by default?", choices: ["reset", "button", "submit", "sendform"], answer: "submit", explain: "A submit button submits its associated form." }
  ]},
  9: { title: "Semantic Webpage Mission", intro: "Choose meaningful elements to organize a webpage.", rounds: [
    { prompt: "Which element represents the main content of a page?", choices: ["<main>", "<aside>", "<footer>", "<span>"], answer: "<main>", explain: "main represents the dominant content of the document body." },
    { prompt: "Which element groups navigation links?", choices: ["<nav>", "<menuitem>", "<links>", "<header>"], answer: "<nav>", explain: "nav represents a section containing navigation links." },
    { prompt: "Which element represents a self-contained composition?", choices: ["<article>", "<div>", "<br>", "<b>"], answer: "<article>", explain: "article represents a self-contained composition that could be distributed independently." },
    { prompt: "Which element represents introductory content for a page or section?", choices: ["<header>", "<head>", "<top>", "<intro>"], answer: "<header>", explain: "header represents introductory content or navigational aids." },
    { prompt: "Why use semantic HTML?", choices: ["To give content meaningful structure", "To replace all CSS", "To make images larger", "To remove headings"], answer: "To give content meaningful structure", explain: "Semantic elements improve meaning, accessibility and document structure." }
  ]},
  10: { title: "Web Quality Challenge", intro: "Become an HTML quality checker by spotting good practices.", rounds: [
    { prompt: "What should every meaningful image have?", choices: ["Alternative text where appropriate", "A second image", "A table border", "A form action"], answer: "Alternative text where appropriate", explain: "Useful alternative text makes image information accessible." },
    { prompt: "Where should the doctype declaration appear?", choices: ["At the start of the document", "After the footer", "Inside a paragraph", "Only in CSS"], answer: "At the start of the document", explain: "The doctype declaration should be the first item in an HTML document." },
    { prompt: "Which practice helps keep HTML readable?", choices: ["Consistent indentation", "One huge line", "Random tag names", "Removing all whitespace"], answer: "Consistent indentation", explain: "Consistent indentation makes nested structure easier to understand." },
    { prompt: "What should you do when a page behaves unexpectedly?", choices: ["Inspect and validate the HTML", "Delete the whole project", "Ignore all errors", "Remove the body element"], answer: "Inspect and validate the HTML", explain: "Inspecting markup and validating the document helps find structural errors." },
    { prompt: "Which choice is best for page structure?", choices: ["Use semantic elements appropriately", "Use headings only for large text", "Use tables for every layout", "Avoid labels on forms"], answer: "Use semantic elements appropriately", explain: "Semantic elements communicate the purpose of page regions and content." }
  ]}
};

export default function HTMLChapterGame({ chapterNumber }: { chapterNumber: number }) {
  const game = CHAPTER_GAMES[chapterNumber];
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const current = game?.rounds[round];
  const percent = useMemo(() => Math.round((score / (game?.rounds.length || 1)) * 100), [score, game]);
  if (!game) return <p className="rounded-xl border bg-white p-5 text-sm text-slate-600">This chapter game is being prepared.</p>;
  function restart() { setRound(0); setSelected(""); setChecked(false); setScore(0); setFinished(false); }
  function check() { if (!selected || checked) return; setChecked(true); if (selected === current.answer) setScore((n) => n + 1); }
  function next() { if (round === game.rounds.length - 1) setFinished(true); else { setRound((n) => n + 1); setSelected(""); setChecked(false); } }
  if (finished) return <section className="mx-auto max-w-3xl rounded-2xl border bg-white p-7 text-center shadow-sm"><div className="text-5xl">🏆</div><p className="mt-3 text-xs font-semibold uppercase tracking-wider text-blue-700">Mission complete</p><h3 className="mt-2 text-3xl font-bold text-slate-900">{score} / {game.rounds.length}</h3><p className="mt-1 text-slate-600">You scored {percent}%</p><div className="mx-auto mt-5 h-3 max-w-md overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: percent + "%" }} /></div><button onClick={restart} className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Play Again</button></section>;
  return <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Chapter {chapterNumber} game</p><h3 className="mt-1 text-xl font-bold text-slate-900">🎮 {game.title}</h3><p className="mt-1 text-sm text-slate-500">{game.intro}</p></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800">Score: {score}/{game.rounds.length}</span></div>
    <div className="mt-5 flex items-center justify-between text-xs font-medium text-slate-500"><span>Challenge {round + 1} of {game.rounds.length}</span><span>{Math.round(((round + 1) / game.rounds.length) * 100)}% complete</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: ((round + 1) / game.rounds.length) * 100 + "%" }} /></div>
    <div className="mt-6 rounded-xl bg-slate-50 p-5"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your mission</p><p className="mt-2 text-lg font-semibold leading-7 text-slate-900">{current.prompt}</p></div>
    <fieldset className="mt-5 space-y-3" disabled={checked}><legend className="mb-3 text-sm font-semibold text-slate-700">Choose your answer</legend>{current.choices.map((choice,index)=><label key={choice} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition ${selected===choice ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"} ${checked && choice===current.answer ? "border-green-400 bg-green-50" : ""}`}><input type="radio" name={`html-game-${chapterNumber}-${round}`} value={choice} checked={selected===choice} onChange={()=>setSelected(choice)} className="h-4 w-4 accent-blue-700"/><span className="font-medium text-slate-800">{String.fromCharCode(65+index)}. {choice}</span></label>)}</fieldset>
    {checked && <div aria-live="polite" className={`mt-5 rounded-xl p-4 text-sm ${selected===current.answer ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}><p className="font-semibold">{selected===current.answer ? "Correct! Great work." : "Not quite. The correct answer is " + current.answer + "."}</p><p className="mt-1 leading-6">{current.explain}</p></div>}
    {!checked ? <button onClick={check} disabled={!selected} className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Check Answer</button> : <button onClick={next} className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">{round===game.rounds.length-1 ? "See My Result" : "Next Challenge"}</button>}
  </section>;
}
