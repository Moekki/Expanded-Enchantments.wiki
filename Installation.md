# Installation

## Requirements

| | |
|---|---|
| Loaders | Fabric, Forge, NeoForge |
| Minecraft | 1.20.1, 1.21.1, 1.21.11, 26.1.2, 26.2, 26.3 |
| Required | [Fabric API](https://modrinth.com/mod/fabric-api) (Fabric only) |

Download the Expanded Enchantments file that matches both your loader and your Minecraft version. Not every loader is available for every version at the same time; the download page lists the files that exist.

## Single player

Put Expanded Enchantments and (on Fabric) Fabric API into your `mods` folder and start the game.

## Server

The mod is needed **on the server and on every client**.

1. Put the same files into the server's `mods` folder.
2. Start the server once. It writes `config/expanded_enchantments.json`.
3. Change what you like – see [Configuration](Configuration) – then restart the server.

Each player's own settings (tooltips, Winging fall distance, Magnetic filter) live on their computer, not on the server. See [Settings and Keys](Settings-and-Keys).

## Updating

Your config is kept when you update. New settings are added with their default values. If something looks wrong after an update, delete `config/expanded_enchantments.json` to get fresh defaults.

Updating to 1.0.0 from an older version:

- [Agility, Runner and Attacker](Optional-Enchantments) are now optional and off for new installations. An existing config keeps them switched on, so gear you already own keeps working.
- Logs you placed yourself are now remembered per world, so [Forrester](Tool-Enchantments#forrester) keeps your log builds safe in every world.
