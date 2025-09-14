# Discord to Skinbox Bot

Discord to Skinbox Bot is a Discord bot that allows users to submit skins for a Rust server through a Discord channel. The bot communicates with the Rust server's RCON to add the submitted skins to the game.

## Installation

1. Clone this repository to your local machine.

2. Install the required dependencies using npm:

	' npm install '

3. Go to 'config.json' file and fill in the required information:
- `server_name`: The name of the Rust server(s).
- `ip`: The IP address (without port) of the Rust server(s).
- `port`: The RCON port of the Rust server(s).
- `password`: The RCON password of the Rust server(s).
- `token`: Your bot's Discord token.
- `guildId`: The ID of the Discord server where the bot will be used.
- `channelId`: The ID of the channel where users will submit skins.
- `adminChannelId`: The ID of the channel admins will accept/deny skins.
- `logs`: The ID of the channel where logs will appear.
- `nameStatus`: The status text displayed on the bot's profile.
- `urlOnly`: You can use this option to force users to submit only URLS of skins, not the ids. (true/false)
- `cooldown`: The cooldown time in minutes between submitting skins.
- `authorizedRoles`: The ID of the role(s) that is authorized to submit skins.
- `staffRole`: The ID of the staff role that can accept or reject skins.
- `pluginSkins`: The plugin that you're using for Skins in lowercase. For example: skinbox, lskins, skinner or skincontroller. If you use a different one, set custom and on the next variable, set your plugin command.
- `customCommand`: JUST IF YOU'RE USING A DIFFERENT PLUGIN. Put here your plugin command, for example: skinbox.addskin 

4. Run the bot:

	' node app.js '

## Usage

- Users with the authorized role can send skin IDs or valid workshop URLs in the specified channel.
- The bot will automatically reconnect to the server if the connection is lost.
- Accept or Deny skins using reactions.

## Multiple Servers Option

  More than 1 server? You now can add them following the next instructions:

1. Copy the variables of the server 1 (https://ibb.co/8zJwZW5) 
2. Paste it down for add one server. Do it to add new servers. (https://ibb.co/K7NyzZy)

  WARNING: Remember to add the , on the last } on every server, except the last one, like on the second screenshot. (https://ibb.co/K7NyzZy)

## Acknowledgments

Thank you very much for purchasing this product. If you have any questions, please feel free to reach out.
