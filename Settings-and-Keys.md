# Settings and Keys

## Keys

| Key | Name in the controls | What it does |
|---|---|---|
| **M** | Toggle Magnetic | Switch [Magnetic](Armor-Enchantments#magnetic) off and on. A message above the hotbar shows the new state. The server remembers it for you, also after a relog. |
| **K** | Open settings | Opens the settings screen described below. |

Both can be changed under *Options → Controls → Key Binds → Expanded Enchantments*.

## The settings screen

Press **K** in game.

| Setting | What it does |
|---|---|
| **Descriptions only with Shift** | On: enchantment descriptions in tooltips only appear while you hold Shift. Off: they are always shown. |
| **Winging fall distance** | How many blocks you fall before [Winging](Elytra-and-Shield-Enchantments#winging) opens your Elytra – from 1 to 20 blocks. |
| **Magnetic filter** | Items that [Magnetic](Armor-Enchantments#magnetic) never pulls towards you. |

### Magnetic filter

Useful for things you do not want to collect, like cobblestone or rotten flesh.

- **Held item** adds whatever you hold in your main hand.
- Or type an item id such as `minecraft:cobblestone` into the field and press **Add**.
- **Remove** takes an item off the list again.

The list holds up to 64 items. It is saved on your computer and applies on every server you play on.

Press **Done** to save.

## Where the settings are stored

Your own settings are in `config/expanded_enchantments_client.json`. The server owner's settings – which enchantments are switched on, limits for the area tools, the anvil and the loot – are on the [Configuration](Configuration) page.
