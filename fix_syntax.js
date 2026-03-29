const fs = require('fs');
let c = fs.readFileSync('game-data.js', 'utf8');

// The issue: line ending with '}}'  followed immediately by newline + "const SHOP_RECIPES"
// We need to insert "];" between them
const broken = "'}}\r\nconst SHOP_RECIPES";
const brokenLF = "'}}\nconst SHOP_RECIPES";
const fixCRLF = "'}}];\r\nconst SHOP_RECIPES";
const fixLF = "'}}];\nconst SHOP_RECIPES";

if (c.includes(broken)) {
  c = c.replace(broken, fixCRLF);
  console.log("Fixed CRLF version!");
} else if (c.includes(brokenLF)) {
  c = c.replace(brokenLF, fixLF);
  console.log("Fixed LF version!");
} else {
  // Show what's around SHOP_RECIPES
  const idx = c.indexOf('const SHOP_RECIPES');
  console.log("Pattern around SHOP_RECIPES:", JSON.stringify(c.slice(idx-30, idx+30)));
}

fs.writeFileSync('game-data.js', c, 'utf8');
console.log("Saved.");

// Verify
const check = fs.readFileSync('game-data.js', 'utf8');
const ok = check.includes("'}}];") && check.includes("const SHOP_RECIPES");
console.log("Verification OK:", ok);
