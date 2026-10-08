# Optional Enchantments

Three enchantments do the same thing as another one. They are kept for players who like them, but they ship **switched off**:

| Optional | Same effect as | Applies to |
|---|---|---|
| [Agility](Armor-Enchantments#agility) | [Sprinter](Armor-Enchantments#sprinter) – more movement speed | <img src="images/items/minecraft/diamond_boots.png" width="20" height="20" alt="Boots" title="Boots"> Boots |
| [Runner](Armor-Enchantments#runner) | [Sprinter](Armor-Enchantments#sprinter) – more movement speed | <img src="images/items/minecraft/diamond_boots.png" width="20" height="20" alt="Boots" title="Boots"> Boots |
| [Attacker](Weapon-Enchantments#attacker) | [Swift Strike](Weapon-Enchantments#swift-strike) – faster attack recharge | <img src="images/items/minecraft/diamond_sword.png" width="20" height="20" alt="Swords" title="Swords"> <img src="images/items/minecraft/diamond_axe.png" width="20" height="20" alt="Axes" title="Axes"> <img src="images/items/minecraft/iron_spear.png" width="20" height="20" alt="Spears" title="Spears"> <img src="images/items/minecraft/trident.png" width="20" height="20" alt="Trident" title="Trident"> <img src="images/items/minecraft/mace.png" width="20" height="20" alt="Mace" title="Mace"> Swords, axes, spears, trident, mace |

While an optional enchantment is off:

- it has no effect,
- it does not appear at the Enchanting Table, at librarians, in chests or on monsters.

Items that already carry it keep it. As soon as it is switched on again, it works and can be found everywhere.

## Switching them on

The server owner sets them to `true` in `config/expanded_enchantments.json` and restarts the server (in single player: your own game):

```
"agility": true,
"runner": true,
"attacker": true,
```

See [Configuration](Configuration#enchantments).

Worlds that were played with an older version of the mod keep these three switched on, so existing gear keeps working after the update.
