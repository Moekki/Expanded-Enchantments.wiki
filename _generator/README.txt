Expanded Enchantments wiki tools

build.js        Rebuilds the data pages from the mod: All Enchantments, the six enchantment category pages, Finding
                Enchantments, Recipes, Advancements and Configuration, and copies the item icons to images/items.
                Hand-written pages are left alone.
check-links.js  Checks that every link points to an existing page and heading, and that every image exists.

After changing the mod:
  1. node _generator/build.js "<path to the expanded-enchantments mod>"
  2. node _generator/check-links.js

Generated pages: Enchantments, Weapon-Enchantments, Armor-Enchantments, Elytra-and-Shield-Enchantments,
Tool-Enchantments, Fishing-Enchantments, Curses, Finding-Enchantments, Recipes, Advancements, Configuration.
Edit build.js for those, not the .md. Extra notes per enchantment are in the NOTES table in build.js.
