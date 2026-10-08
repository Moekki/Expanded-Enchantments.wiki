// Builds the data-driven pages of the Expanded Enchantments wiki straight from the mod: every enchantment (names,
// levels, items, sources, level texts), recipes, advancements and the config reference. Hand-written pages are not
// touched. Re-run after changing the mod so the wiki stays in sync.
//
// usage: node _generator/build.js <path to the expanded-enchantments mod checkout>
const fs = require('fs'), path = require('path');
const MOD = process.argv[2];
if (!MOD) { console.error('usage: node _generator/build.js <mod dir>'); process.exit(1); }
const WIKI = path.resolve(__dirname, '..');
const RES = path.join(MOD, 'src', 'main', 'resources');
const ASSETS = path.join(RES, 'assets', 'expanded_enchantments');
const DATA = path.join(RES, 'data', 'expanded_enchantments');
const JAVA = path.join(MOD, 'src', 'main', 'java', 'com', 'mki', 'expandedenchantments');
const NS = 'expanded_enchantments';

const read = f => fs.readFileSync(f, 'utf8');
const readJson = f => JSON.parse(read(f));
const LANG = readJson(path.join(ASSETS, 'lang', 'en_us.json'));
const write = (name, text) => { fs.writeFileSync(path.join(WIKI, name + '.md'), text.trim() + '\n'); console.log('wrote', name); };
// ---------------- item icons: the mod's own textures plus vanilla ones from the Minecraft jar of the dev setup
const ICONS = path.join(WIKI, 'images', 'items');
const VANILLA_DIR = path.join(ICONS, 'minecraft');
const VANILLA_TEXTURES = {
  gold_ingot: 'item/gold_ingot', amethyst_shard: 'item/amethyst_shard', ghast_tear: 'item/ghast_tear',
  lapis_lazuli: 'item/lapis_lazuli', ender_pearl: 'item/ender_pearl', iron_ingot: 'item/iron_ingot',
  obsidian: 'block/obsidian', enchanting_table: 'block/enchanting_table_side',
  book: 'item/book', enchanted_book: 'item/enchanted_book', experience_bottle: 'item/experience_bottle',
  diamond_sword: 'item/diamond_sword', diamond_axe: 'item/diamond_axe', diamond_pickaxe: 'item/diamond_pickaxe',
  diamond_shovel: 'item/diamond_shovel', diamond_hoe: 'item/diamond_hoe', iron_spear: 'item/iron_spear',
  trident: 'item/trident', mace: 'item/mace', bow: 'item/bow', crossbow: 'item/crossbow_standby',
  elytra: 'item/elytra', fishing_rod: 'item/fishing_rod',
  diamond_helmet: 'item/diamond_helmet', diamond_chestplate: 'item/diamond_chestplate',
  diamond_leggings: 'item/diamond_leggings', diamond_boots: 'item/diamond_boots',
};
function findMinecraftJar(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findMinecraftJar(full);
      if (found) return found;
    } else if (/^minecraft-merged-.*\.jar$/.test(entry.name) && !entry.name.includes('sources')) {
      return full;
    }
  }
  return null;
}
function copyVanillaIcons() {
  const jar = findMinecraftJar(path.join(MOD, '.gradle', 'loom-cache', 'minecraftMaven'));
  if (!jar) throw new Error('Minecraft jar not found - build the mod once so .gradle/loom-cache exists');
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ee-wiki-'));
  const entries = Object.values(VANILLA_TEXTURES).map(t => `assets/minecraft/textures/${t}.png`);
  // Windows ships a tar that reads zip files; elsewhere unzip does the job.
  const winTar = 'C:/Windows/System32/tar.exe';
  if (fs.existsSync(winTar)) require('child_process').execFileSync(winTar, ['-xf', jar, '-C', tmp, ...entries]);
  else require('child_process').execFileSync('unzip', ['-o', '-q', jar, ...entries, '-d', tmp]);
  fs.mkdirSync(VANILLA_DIR, { recursive: true });
  for (const [name, texture] of Object.entries(VANILLA_TEXTURES)) {
    fs.copyFileSync(path.join(tmp, 'assets', 'minecraft', 'textures', texture + '.png'), path.join(VANILLA_DIR, name + '.png'));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
copyVanillaIcons();
const img = (src, size, title) => `<img src="${src}" width="${size}" height="${size}" alt="${title}" title="${title}">`;
const vanillaIcon = (name, size, title) => VANILLA_TEXTURES[name] ? img(`images/items/minecraft/${name}.png`, size, title) : '';

const tagValues = rel => { try { return readJson(path.join(RES, 'data', rel)).values.map(v => typeof v === 'string' ? v : v.id); } catch { return []; } };

// ---------------- enchantments
const ENCHANT_IDS = fs.readdirSync(path.join(DATA, 'enchantment')).map(f => f.replace('.json', '')).sort();
const DEF = Object.fromEntries(ENCHANT_IDS.map(id => [id, readJson(path.join(DATA, 'enchantment', id + '.json'))]));
const nameOf = id => LANG[`enchantment.${NS}.${id}`];
const roman = n => ['', 'I', 'II', 'III', 'IV', 'V'][n] || String(n);
const anchor = id => nameOf(id).toLowerCase().replace(/[^\w\- ]/g, '').trim().replace(/ /g, '-');

const vanillaTag = t => new Set(tagValues(`minecraft/tags/enchantment/${t}.json`).map(v => v.replace(`${NS}:`, '')));
const CURSES = vanillaTag('curse');
const TREASURE = vanillaTag('treasure');
const IN_TABLE = vanillaTag('in_enchanting_table');

// Optional enchantments ship switched off: their config field defaults to false.
const configJava = read(path.join(JAVA, 'config', 'ExpandedEnchantmentsConfig.java'));
const camel = id => id.replace(/_(\w)/g, (_, c) => c.toUpperCase());
const OPTIONAL = new Set(ENCHANT_IDS.filter(id => new RegExp(`public Boolean ${camel(id)} = false;`).test(configJava)));

// Readable names (and icons) for the item tags the enchantments use. The shield has no flat item texture in
// vanilla - it is drawn as a 3D model - so it stays text only.
const ITEM_NAMES = {
  '#minecraft:enchantable/foot_armor': 'Boots', '#minecraft:enchantable/head_armor': 'Helmets',
  '#minecraft:enchantable/chest_armor': 'Chestplates', '#minecraft:enchantable/leg_armor': 'Leggings',
  '#minecraft:enchantable/armor': 'All armor', '#minecraft:enchantable/durability': 'Anything with durability',
  '#minecraft:enchantable/fishing': 'Fishing Rod', '#minecraft:swords': 'Swords', '#minecraft:axes': 'Axes',
  '#minecraft:spears': 'Spears', '#minecraft:pickaxes': 'Pickaxes', '#minecraft:hoes': 'Hoes', '#minecraft:shovels': 'Shovels',
  'minecraft:trident': 'Trident', 'minecraft:mace': 'Mace', 'minecraft:bow': 'Bow', 'minecraft:crossbow': 'Crossbow',
  'minecraft:shield': 'Shield', 'minecraft:elytra': 'Elytra',
};
const ITEM_ICONS = {
  Boots: ['diamond_boots'], Helmets: ['diamond_helmet'], Chestplates: ['diamond_chestplate'], Leggings: ['diamond_leggings'],
  'All armor': ['diamond_helmet', 'diamond_chestplate', 'diamond_leggings', 'diamond_boots'], 'Fishing Rod': ['fishing_rod'],
  Swords: ['diamond_sword'], Axes: ['diamond_axe'], Spears: ['iron_spear'], Pickaxes: ['diamond_pickaxe'], Hoes: ['diamond_hoe'],
  Shovels: ['diamond_shovel'], Trident: ['trident'], Mace: ['mace'], Bow: ['bow'], Crossbow: ['crossbow'], Elytra: ['elytra'],
};
const itemIcons = (name, size) => (ITEM_ICONS[name] || []).map(i => vanillaIcon(i, size, name)).join('');
function itemsOf(ref) {
  if (ITEM_NAMES[ref]) return [ITEM_NAMES[ref]];
  if (ref.startsWith(`#${NS}:`)) {
    return tagValues(`${NS}/tags/item/${ref.slice(NS.length + 2)}.json`).flatMap(itemsOf);
  }
  throw new Error('no readable name for item tag ' + ref);
}
const appliesTo = id => [...new Set(itemsOf(DEF[id].supported_items))].join(', ');
const needsBook = id => ['Elytra', 'Shield'].includes(appliesTo(id));
const appliesToItems = id => [...new Set(itemsOf(DEF[id].supported_items))];
// Category pages: icon and name for every item. Overview: icons only, text where there is no icon.
const appliesToFull = id => appliesToItems(id).map(n => `${itemIcons(n, 20)} ${n}`.trim()).join(', ');
const appliesToCompact = id => appliesToItems(id).map(n => itemIcons(n, 20) || n).join(' ');

// Boss drops and themed chests, read from the handlers so the wiki follows the mod.
const MOD_CONST = Object.fromEntries([...read(path.join(JAVA, 'registry', 'ModEnchantments.java')).matchAll(/ResourceKey<Enchantment> (\w+) = key\("(\w+)"\)/g)].map(m => [m[1], m[2]]));
const BOSS_NAMES = { WITHER: 'Wither', ENDER_DRAGON: 'Ender Dragon', WARDEN: 'Warden', ELDER_GUARDIAN: 'Elder Guardian' };
const BOSS_DROPS = [...read(path.join(JAVA, 'system', 'BossLootHandler.java')).matchAll(/addDrop\(EntityTypes\.(\w+), ([\d.]+)F, ([^)]+)\)/g)]
  .map(m => ({ boss: BOSS_NAMES[m[1]] || m[1], chance: parseFloat(m[2]), ids: [...m[3].matchAll(/ModEnchantments\.(\w+)/g)].map(c => MOD_CONST[c[1]]) }));
const CHEST_NAMES = {
  END_CITY_TREASURE: 'End City', SHIPWRECK_TREASURE: 'Shipwreck treasure', BURIED_TREASURE: 'Buried treasure',
  ABANDONED_MINESHAFT: 'Abandoned Mineshaft', ANCIENT_CITY: 'Ancient City', BASTION_TREASURE: 'Bastion treasure room',
  BASTION_OTHER: 'Bastion', WOODLAND_MANSION: 'Woodland Mansion', VILLAGE_ARMORER: 'Village armorer',
  VILLAGE_WEAPONSMITH: 'Village weaponsmith', PILLAGER_OUTPOST: 'Pillager Outpost', SIMPLE_DUNGEON: 'Dungeon',
};
const THEMES = [...read(path.join(JAVA, 'system', 'ThemedLootHandler.java')).matchAll(/new Theme\(List\.of\(([^)]*)\), ([\d.]+)F,\s*List\.of\(([^)]*)\)\)/g)]
  .map(m => ({ chests: [...m[1].matchAll(/BuiltInLootTables\.(\w+)/g)].map(c => CHEST_NAMES[c[1]] || c[1]), chance: parseFloat(m[2]), ids: [...m[3].matchAll(/ModEnchantments\.(\w+)/g)].map(c => MOD_CONST[c[1]]) }));
const pct = c => `${Math.round(c * 100)}%`;

function sources(id) {
  const list = [];
  if (IN_TABLE.has(id)) list.push(needsBook(id) ? 'Enchanting Table (books only)' : 'Enchanting Table');
  if (!TREASURE.has(id) || CURSES.has(id) || id === 'strong_wings' || id === 'guardian_angel') list.push('Chest loot');
  if (!TREASURE.has(id) && !CURSES.has(id)) list.push('Librarians');
  for (const t of THEMES) if (t.ids.includes(id)) list.push(`${t.chests.join(' / ')} chests`);
  for (const b of BOSS_DROPS) if (b.ids.includes(id)) list.push(b.chance < 1 ? `${b.boss} (${pct(b.chance / b.ids.length)})` : b.boss);
  return list.join(', ');
}

// Player-facing notes that the level texts do not cover.
const NOTES = {
  vampirismus: 'Heals you, it does not drain the target any further.',
  stronger: 'Only reacts to attackers that swing an axe at your raised shield.',
  winging: 'Your Elytra opens by itself once you have fallen far enough. The fall distance is your own setting: press **K** in game, see [Settings and Keys](Settings-and-Keys).',
  strong_wings: 'Not found at the Enchanting Table. Every Ender Dragon drops a book.',
  glowing: 'The light follows you and disappears when you take the helmet off. It does not stop monsters from spawning or coming near you: monsters never spawn that close to a player anyway.',
  vein_miner: 'Sneak to mine a single ore block. Only works on ores; the limits can be changed by the server owner.',
  autosmelt: 'Raw iron, raw gold, raw copper and Ancient Debris drop smelted. Fortune still works. Every Wither drops a book.',
  forrester: 'Only natural trees with leaves nearby are felled, logs you placed yourself are never touched. Sneak to chop a single log.',
  stone_skin: 'Adds armor points on top of a little protection, so it works together with Protection without making you invulnerable.',
  magnetic: 'Press **M** to switch it off and on. Items you never want pulled in can be put on a filter list in the settings (**K**), see [Settings and Keys](Settings-and-Keys).',
  last_stand: 'After it triggers, it rests for one minute.',
  guardian_angel: 'Saves you every time it is ready, then needs 45 minutes of play time. A status icon with a timer shows how long it still rests; milk does not skip it. Every Ender Dragon drops a book.',
  shocker: 'Hits players and monsters around the target. Villagers, traders and animals – tamed or wild – are never affected.',
  night_hunter: 'Melee hits against monsters only, while it is dark outside. The Warden drops a book.',
  reaper: 'Monsters only.',
  arrow_storm: 'The extra arrows cannot be picked up.',
  strong_fish: 'Instead of the catch, a hostile water creature bites and is pulled ashore. Beat it and you get the lost catch twice. At level III an Elder Guardian shows up at most once every 20 minutes per player.',
  shoal: 'The extra catches are always fish, so treasure stays as rare as with Luck of the Sea alone.',
  blessed_catch: 'Enchanted gear from the water can roll enchantments from this mod as well.',
  harvest: 'Breaks only ripe crops and replants them with a seed from their own drops. Sneak to harvest a single crop.',
  excavation: 'Digs a 3×3 square across the direction you are looking. Only blocks a shovel is meant for, and never harder than the block you dug. Sneak to dig a single block.',
  execution: 'Melee hits only.',
  skewer: 'Only the spear charge (hold use and run into the target) triggers it, normal stabs do not.',
  reflect: 'The returned arrow now counts as yours. Tridents fly back as well but keep their owner.',
  updraft: 'Only rockets used while gliding.',
  permeable: 'Every fourth hit that the shield would block goes through.',
  horde: 'Monsters within 20 blocks target you, Endermen included.',
  respawn: 'Bosses are never copied. Copies cannot bring back further copies, and they despawn like normal monsters.',
  scream: 'Only sounds – nothing actually happens.',
  sinking: 'You cannot swim up and are pulled down while in water.',
  burning_arrow: 'Only matters when your arrows are on fire, e.g. with Flame.',
  frayed_line: 'Not found at the Enchanting Table, only in loot.',
  fragility: 'The opposite of Unbreaking.',
  butterfingers: 'Only players drop their weapon. It lands in front of you and is never lost.',
};

const CATEGORIES = [
  { page: 'Weapon-Enchantments', title: 'Weapon Enchantments', intro: 'Enchantments for swords, axes, spears, the mace, tridents, bows and crossbows.',
    ids: ['vampirismus', 'swift_strike', 'night_hunter', 'reaper', 'execution', 'heavy_impact', 'shocker', 'poisoning', 'skewer', 'arrow_storm', 'attacker'] },
  { page: 'Armor-Enchantments', title: 'Armor Enchantments', intro: 'Enchantments for helmets, chestplates, leggings and boots.',
    ids: ['tanker', 'stone_skin', 'last_stand', 'guardian_angel', 'wisdom', 'glowing', 'magnetic', 'sprinter', 'jumper', 'deeply_rooted', 'agility', 'runner'] },
  { page: 'Elytra-and-Shield-Enchantments', title: 'Elytra and Shield Enchantments', intro: 'Elytra and shields cannot be put into the Enchanting Table directly. Enchant a **book** there and combine it with the item on an anvil.',
    ids: ['winging', 'strong_wings', 'updraft', 'stronger', 'reflect'] },
  { page: 'Tool-Enchantments', title: 'Tool Enchantments', intro: 'Enchantments for pickaxes, axes, shovels and hoes. All area tools mine only one block while you **sneak**.',
    ids: ['vein_miner', 'autosmelt', 'forrester', 'excavation', 'harvest'] },
  { page: 'Fishing-Enchantments', title: 'Fishing Enchantments', intro: 'Enchantments for the fishing rod.',
    ids: ['strong_fish', 'shoal', 'blessed_catch', 'harpoon'] },
  { page: 'Curses', title: 'Curses', intro: 'Curses have only downsides. They cannot be removed on a grindstone, but the [Enchantment Extraction Table](Enchantment-Extraction-Table#removing-curses) can pull them off with a Curse Breaker.',
    ids: ['permeable', 'horde', 'respawn', 'scream', 'sinking', 'burning_arrow', 'exhaustion', 'frayed_line', 'fragility', 'butterfingers'] },
];
const categoryOf = id => CATEGORIES.find(c => c.ids.includes(id));
const covered = CATEGORIES.flatMap(c => c.ids);
const missing = ENCHANT_IDS.filter(id => !covered.includes(id));
if (missing.length) throw new Error('enchantments without a wiki category: ' + missing.join(', '));

function section(id) {
  const def = DEF[id];
  const rows = [
    ['Max level', roman(def.max_level)],
    ['Applies to', appliesToFull(id)],
    ['Found', sources(id)],
  ];
  if (def.exclusive_set) rows.push(['Not combinable with', [].concat(def.exclusive_set).map(e => humanizeVanilla(e)).join(', ')]);
  let out = `## ${nameOf(id)}\n\n`;
  if (OPTIONAL.has(id)) out += `> **Optional enchantment** – switched off by default, see [Optional Enchantments](Optional-Enchantments).\n\n`;
  out += `${LANG[`enchantment.${NS}.${id}.description`]}\n\n| | |\n|---|---|\n${rows.map(r => `| ${r[0]} | ${r[1]} |`).join('\n')}\n\n`;
  const levels = [];
  for (let l = 1; l <= def.max_level; l++) levels.push(`- **${roman(l)}:** ${LANG[`enchantment.${NS}.${id}.description.${l}`]}`);
  out += levels.join('\n') + '\n';
  if (NOTES[id]) out += `\n${NOTES[id]}\n`;
  return out;
}
const humanizeVanilla = id => id.split(':').pop().split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

for (const c of CATEGORIES) {
  write(c.page, `# ${c.title}\n\n${c.intro}\n\n${c.ids.map(section).join('\n')}`);
}

// Overview of everything.
const overviewRow = id => {
  const kind = CURSES.has(id) ? 'Curse' : OPTIONAL.has(id) ? 'Optional' : TREASURE.has(id) ? 'Treasure' : '';
  return `| [${nameOf(id)}](${categoryOf(id).page}#${anchor(id)}) | ${roman(DEF[id].max_level)} | ${appliesToCompact(id)} | ${kind} | ${LANG[`enchantment.${NS}.${id}.description`]} |`;
};
write('Enchantments', `# All Enchantments

Expanded Enchantments adds ${ENCHANT_IDS.length - CURSES.size} enchantments and ${CURSES.size} curses. Hover an enchanted item and hold **Shift** to read what each one does at its level.

${CATEGORIES.map(c => `## ${c.title}

| Name | Max | Applies to | Type | Effect |
|---|---|---|---|---|
${c.ids.map(overviewRow).join('\n')}`).join('\n\n')}

**Treasure** enchantments are not offered by the Enchanting Table. **Optional** enchantments are switched off by default, see [Optional Enchantments](Optional-Enchantments).`);

// Where to find: boss drops and themed chests are generated, the rest of the page is written here too.
write('Finding-Enchantments', `# Finding Enchantments

With so many new enchantments, it helps to know where to look for a specific one.

## Enchanting Table

All regular enchantments of this mod appear at the Enchanting Table, just like vanilla ones. Curses can show up there as well. Higher levels need more bookshelves, exactly as in vanilla.

Elytra and shields cannot be enchanted at the table directly – enchant a **book** instead and combine it on an anvil.

Not offered by the table: ${[...TREASURE].filter(id => !CURSES.has(id)).map(id => `**${nameOf(id)}**`).join(', ')} and **${nameOf('frayed_line')}**.

## Librarians

Librarian villagers sell books of all regular enchantments of this mod that are switched on. Treasure enchantments and curses are never sold.

## Chest loot

Enchanted books and gear in any chest can roll enchantments and curses from this mod.

## Themed chests

Some structures have an **extra** chance for a book that fits them. This comes on top of their normal loot.

| Structure | Chance | Possible books |
|---|---|---|
${THEMES.map(t => `| ${t.chests.join(', ')} | ${pct(t.chance)} | ${vanillaIcon('enchanted_book', 20, 'Enchanted Book')} ${t.ids.map(id => `[${nameOf(id)}](${categoryOf(id).page}#${anchor(id)})`).join(', ')} |`).join('\n')}

## Bosses

| Boss | Book | Chance |
|---|---|---|
${BOSS_DROPS.map(b => `| ${b.boss} | ${vanillaIcon('enchanted_book', 20, 'Enchanted Book')} ${b.ids.map(id => `[${nameOf(id)}](${categoryOf(id).page}#${anchor(id)})`).join(' or ')} | ${pct(b.chance)} |`).join('\n')}

Boss books are level I. Combine two books on an anvil to raise the level.

## Monsters and fishing

- Monsters that spawn with enchanted gear can carry enchantments from this mod. Watch out for a zombie with a Vampirism sword.
- With [${nameOf('blessed_catch')}](Fishing-Enchantments#${anchor('blessed_catch')}), gear you fish up can carry them as well.

## Moving enchantments around

The [Enchantment Extraction Table](Enchantment-Extraction-Table) moves an enchantment from an item onto a book, so you can put it on a different item.`);

// ---------------- recipes and icons
fs.mkdirSync(ICONS, { recursive: true });
for (const f of fs.readdirSync(path.join(ASSETS, 'textures', 'item'))) fs.copyFileSync(path.join(ASSETS, 'textures', 'item', f), path.join(ICONS, f));
fs.copyFileSync(path.join(ASSETS, 'textures', 'block', 'enchantment_extractor_block_front.png'), path.join(ICONS, 'enchantment_extractor_block.png'));
fs.copyFileSync(path.join(ASSETS, 'textures', 'mob_effect', 'guardian_angel_cooldown.png'), path.join(ICONS, 'guardian_angel_cooldown.png'));
const itemName = id => id.startsWith(NS + ':')
  ? (LANG[`item.${NS}.${id.split(':')[1]}`] || LANG[`block.${NS}.${id.split(':')[1]}`])
  : humanizeVanilla(id);
const icon = (id, size) => fs.existsSync(path.join(ICONS, id.split(':')[1] + '.png')) && id.startsWith(NS + ':')
  ? `<img src="images/items/${id.split(':')[1]}.png" width="${size}" height="${size}" alt="${itemName(id)}" title="${itemName(id)}">` : '';
const cell = id => id ? (icon(id, 32) || vanillaIcon(id.split(':')[1], 32, itemName(id)) || `<sub>${itemName(id)}</sub>`) : '';
const RECIPES = fs.readdirSync(path.join(DATA, 'recipe')).map(f => readJson(path.join(DATA, 'recipe', f)));
write('Recipes', `# Recipes

${RECIPES.map(r => {
  const result = r.result.id;
  const grid = r.pattern.map(row => `| ${[...row.padEnd(3)].map(ch => cell(r.key[ch])).join(' | ')} |`).join('\n');
  return `## ${itemName(result)}

${icon(result, 48)}

| | | |
|---|---|---|
${grid}

Gives ${r.result.count || 1}× ${itemName(result)}.`;
}).join('\n\n')}`);

// ---------------- advancements
const ADV = fs.readdirSync(path.join(DATA, 'advancement')).map(f => ({ id: f.replace('.json', ''), ...readJson(path.join(DATA, 'advancement', f)) }));
const order = ['root', 'extractor', 'curse_breaker', 'guardian_angel', 'reflect', 'harvest', 'vein_miner', 'elder_catch'];
ADV.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const frame = f => ({ task: 'Advancement', goal: 'Goal', challenge: 'Challenge' }[f || 'task']);
write('Advancements', `# Advancements

The mod has its own advancement tab.

| Advancement | Type | How to get it |
|---|---|---|
${ADV.map(a => `| **${LANG[a.display.title.translate]}** | ${frame(a.display.frame)} | ${LANG[a.display.description.translate]} |`).join('\n')}`);

// ---------------- configuration, from the comments the mod writes into its config files
const COMMENTS = {};
const commentsJava = read(path.join(JAVA, 'config', 'ConfigComments.java'));
for (const m of commentsJava.matchAll(/(SERVER|CLIENT)\.put\("([^"]+)",\s*((?:"(?:[^"\\]|\\.)*"\s*\+?\s*)+)\)/g)) {
  const text = [...m[3].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(s => s[1]).join('').replace(/\\n/g, ' ').replace(/\\"/g, '"');
  COMMENTS[`${m[1]}:${m[2]}`] = text;
}
for (const m of commentsJava.matchAll(/enchantment\("(\w+)", "((?:[^"\\]|\\.)*)"\)/g)) COMMENTS[`SERVER:enchantments.${m[1]}`] = `${m[2]} Default: true`;
const OPTIONAL_TEXT = (commentsJava.match(/OPTIONAL = "([^"]*)"\s*\+\s*"([^"]*)"/) || []).slice(1).join('');
for (const m of commentsJava.matchAll(/SERVER\.put\("enchantments\.(\w+)", "([^"]*)" \+ OPTIONAL \+ "([^"]*)"\)/g)) COMMENTS[`SERVER:enchantments.${m[1]}`] = m[2] + OPTIONAL_TEXT + m[3];

function settingsTable(side, prefix) {
  const rows = Object.entries(COMMENTS)
    .filter(([k]) => k.startsWith(`${side}:${prefix}.`))
    .map(([k, text]) => {
      const def = (text.match(/Default: (.+?)\.?$/) || [])[1] || '';
      return `| \`${k.split('.').pop()}\` | \`${def}\` | ${text.replace(/\s*Default: .+$/, '')} |`;
    });
  return `| Setting | Default | What it does |\n|---|---|---|\n${rows.join('\n')}`;
}
const sectionsOf = side => Object.keys(COMMENTS).filter(k => k.startsWith(side + ':') && !k.includes('.')).map(k => k.split(':')[1]);
write('Configuration', `# Configuration

There are two config files. Every setting has a short explanation right above it in the file. Delete a file to get the defaults back.

- \`config/expanded_enchantments.json\` – **server** settings. In single player, your own game is the server. Changes need a restart.
- \`config/expanded_enchantments_client.json\` – your **own** settings, on every server you join. Easier to change in game with the settings key (**K**), see [Settings and Keys](Settings-and-Keys).

## Server settings

${sectionsOf('SERVER').map(s => `### ${s}\n\n${COMMENTS['SERVER:' + s]}\n\n${settingsTable('SERVER', s)}`).join('\n\n')}

## Client settings

${sectionsOf('CLIENT').map(s => `### ${s}\n\n${COMMENTS['CLIENT:' + s]}\n\n${settingsTable('CLIENT', s)}`).join('\n\n')}`);
