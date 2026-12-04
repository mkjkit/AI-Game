const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../src/components/student");
const sources = ["ChapterGames.tsx", "ChapterGames6to9.tsx", "ChapterGames10to15.tsx", "ChapterGames16to17.tsx"];

function property(node, name) {
  if (!node || !ts.isObjectLiteralExpression(node)) return undefined;
  const item = node.properties.find((p) => ts.isPropertyAssignment(p) &&
    ((ts.isIdentifier(p.name) && p.name.text === name) || (ts.isStringLiteral(p.name) && p.name.text === name)));
  return item && item.initializer;
}
function literal(node) {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) {
    const out = {};
    for (const p of node.properties) if (ts.isPropertyAssignment(p)) {
      const key = ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : null;
      if (key) out[key] = literal(p.initializer);
    }
    return out;
  }
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "q") {
    const [prompt, options, answer, explanation, hint] = node.arguments.map(literal);
    return { prompt, options, answer, explanation, hint };
  }
  throw new Error("Unsupported question expression: " + node.getText());
}
function readPacks(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let packs;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "packs") packs = node.initializer;
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (!packs || !ts.isObjectLiteralExpression(packs)) throw new Error("Could not locate packs in " + file);
  const result = [];
  for (const entry of packs.properties) {
    if (!ts.isPropertyAssignment(entry)) continue;
    const chapterNumber = Number(entry.name.getText(source).replace(/["']/g, ""));
    const games = property(entry.initializer, "games");
    if (!Number.isInteger(chapterNumber) || !games || !ts.isArrayLiteralExpression(games)) continue;
    for (const gameNode of games.elements) {
      const game = literal(gameNode);
      result.push({ chapter_number: chapterNumber, id: game.id, title: game.title, subtitle: game.subtitle || "",
        skill: game.skill || "", questions: game.questions.map((q) => ({
          prompt: q.prompt, options: q.options, answer: q.answer,
          explanation: q.explanation || "", hint: q.hint || ""
        })) });
    }
  }
  return result;
}
const all = sources.flatMap((name) => readPacks(path.join(root, name)));
const keys = new Set();
for (const game of all) {
  const key = game.chapter_number + ":" + game.id;
  if (keys.has(key)) throw new Error("Duplicate game definition: " + key);
  keys.add(key);
  if (!Array.isArray(game.questions) || !game.questions.length) throw new Error("No questions: " + key);
  for (const q of game.questions) {
    if (!q.prompt || !Array.isArray(q.options) || q.options.length < 2) throw new Error("Invalid MCQ in " + key);
    if (!Number.isInteger(q.answer) && typeof q.answer !== "string") throw new Error("Invalid answer in " + key);
  }
}
const count = all.reduce((sum, game) => sum + game.questions.length, 0);
const output = path.resolve(__dirname, "../../backend/apps/learning_content/fixtures/python_game_questions.json");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(all, null, 2) + "\n");
console.log("Exported " + all.length + " games and " + count + " questions to " + output);
