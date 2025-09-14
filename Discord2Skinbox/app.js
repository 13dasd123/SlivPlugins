const fs = require('fs');
const { Client } = require('rustrcon');
const { Client: DiscordClient, GatewayIntentBits, ActivityType } = require('discord.js');
const { token, guildId, channelId, servers, nameStatus, cooldown, authorizedRole, staffRole, pluginSkins, customCommand, logs, bypass_verification_role } = require('./config.json');

const rconConnections = [];
const cooldowns = new Set();
const pendingSkinsFile = './pending-skins.json';
let pendingSkins = [];

const client = new DiscordClient({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
    ]
});

const startBot = async () => {
    for (const server of servers) {
        const rcon = new Client({
            ip: server.ip,
            port: server.port,
            password: server.password
        });

        try {
            await rcon.login();
            rcon.server_name = server.server_name;
            rcon.logs = server.logs;
            rconConnections.push(rcon);
            console.log(`RCON Connection Established for server at ${server.ip}:${server.port}.`);
        } catch (error) {
            console.error(`Error Establishing RCON Connection for server at ${server.ip}:${server.port}:`, error);
        }
    }
};

startBot();

function loadPendingSkins() {
    try {
        const data = fs.readFileSync(pendingSkinsFile, 'utf8');
        pendingSkins = JSON.parse(data);
        console.log(`Loaded Pending Skins: ${pendingSkins.length}`);
    } catch (err) {
        console.error('Error Loading Pending Skins:', err);
    }
}

loadPendingSkins();

client.once('ready', () => {
    console.log(`Ready! Connected as ${client.user.tag}`);
    client.user.setActivity(nameStatus, { type: ActivityType.Game });
});

client.on('messageCreate', async (message) => {
    if (message.guildId !== guildId || message.author.bot) {
        return;
    }

    if (!message.member) {
        return;
    }

    const hasAuthorizedRole = message.member.roles.cache.has(authorizedRole);
    const isStaffMember = message.member.roles.cache.has(staffRole);

    const isBypassVerificationUser = message.member.roles.cache.has(bypass_verification_role);

    
    const content = message.content.trim();

    if (content.startsWith('!acceptall')) {
        if (isStaffMember) {
            if (pendingSkins.length > 0) {
                for (const pendingSkin of pendingSkins) {
                    try {
                        for (const rcon of rconConnections) {
                            let addSkinCommand = '';
                            if (pluginSkins === 'lskins') {
                                addSkinCommand = `lskins add ${pendingSkin.skinId}`;
                            } else if (pluginSkins === 'skincontroller') {
                                addSkinCommand = `addskin ${pendingSkin.skinId}`;
                            } else if (pluginSkins === 'skinbox') {
                                addSkinCommand = `skinbox.addskin ${pendingSkin.skinId}`;
                            } else if (pluginSkins === 'custom') {
                                addSkinCommand = `${customCommand} ${pendingSkin.skinId}`;
                            }

                            await rcon.send(addSkinCommand);

                            const acceptMessage = `🟩 **Skin Accepted on ${rcon.server_name}** 🟩\nSkin ID: ${pendingSkin.skinId}\nAccepted by ${message.member} @silent`;
                            client.channels.cache.get(logs).send(acceptMessage);
                        }
                    } catch (error) {
                        console.error(error);
                    }
                }
                pendingSkins = [];
                savePendingSkins();
                message.reply('All pending skins have been accepted.');
            } else {
                message.reply('There are no pending skins to accept.');
            }
        } else {
            message.reply('You do not have permission to use this command.');
        }
    }

    if (content.startsWith('!rejectall')) {
        if (isStaffMember) {
            if (pendingSkins.length > 0) {
                for (const pendingSkin of pendingSkins) {
                    const user = await message.guild.members.fetch(pendingSkin.userId);
                    const rejectMessage = `🟥 **Skin Rejected** 🟥\nSkin ID: ${pendingSkin.skinId}\nRejected by ${message.member} @silent`;
                    client.channels.cache.get(logs).send(rejectMessage);
                }
                pendingSkins = [];
                savePendingSkins();
                message.reply('All pending skins have been rejected.');
            } else {
                message.reply('There are no pending skins to reject.');
            }
        } else {
            message.reply('You do not have permission to use this command.');
        }
    }
{
    if (message.channelId === channelId) {
        if (!hasAuthorizedRole) {
            message.reply('You do not have permission to do this. You must have the authorized role.');
            return;
        }

        if (cooldowns.has(message.author.id)) {
            message.reply(`You cannot add skins so quickly, please wait for ${cooldown} minutes.`);
            return;
        }

        const numberMatch = content.match(/^\d{8,}$/);
        const urlMatch = content.match(/\/(?:sharedfiles\/filedetails\/\?id=)?(\d+)/);

        if (numberMatch) {
            const skinId = numberMatch[0];
            const requestMessage = await message.reply(`Skin with ID ${skinId} added to the pending list.\n**Staff Only:** Do you want to accept this skin? React with ✅ to accept or ❌ to reject`);

            try {
                await requestMessage.react('✅');
                await requestMessage.react('❌');
            } catch (error) {
                console.error('Error adding reactions:', error);
            }

            addPendingSkin(skinId, message.author.id, requestMessage);
        } else if (urlMatch) {
            const skinId = urlMatch[1];
            const requestMessage = await message.reply(`Skin with ID ${skinId} added to the pending list.\n**Staff Only:** Do you want to accept this skin? React with ✅ to accept or ❌ to reject.`);

            try {
                await requestMessage.react('✅');
                await requestMessage.react('❌');
            } catch (error) {
                console.error('Error adding reactions:', error);
            }

            addPendingSkin(skinId, message.author.id, requestMessage);
        } else {
            message.reply('Invalid format. You must send the skin ID or the workshop link ensuring the ID numbers are at the end of the URL.');
        }
    }
}
});

client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;

    const requestMessage = reaction.message;

    if (requestMessage && (reaction.emoji.name === '✅' || reaction.emoji.name === '❌')) {
        const skinId = requestMessage.content.match(/Skin with ID (\d+)/)[1];
        const isApproval = reaction.emoji.name === '✅';

        const member = await requestMessage.guild.members.fetch(user.id);

        const isStaffMember = member.roles.cache.has(staffRole);

        if (isStaffMember) {
            if (isApproval) {
                try {
                    for (const rcon of rconConnections) {
                        let addSkinCommand = '';
                        if (pluginSkins === 'lskins') {
                            addSkinCommand = `lskins add ${skinId}`;
                        } else if (pluginSkins === 'skincontroller') {
                            addSkinCommand = `addskin ${skinId}`;
                        } else if (pluginSkins === 'skinbox') {
                            addSkinCommand = `skinbox.addskin ${skinId}`;
                        } else if (pluginSkins === 'custom') {
                            addSkinCommand = `${customCommand} ${skinId}`;
                        }
                        await rcon.send(addSkinCommand);

                        const acceptMessage = `🟩 **Skin Accepted on ${rcon.server_name}** 🟩\n\nSkin ID: ${skinId}\nAccepted by ${member}`;
                        client.channels.cache.get(logs).send(acceptMessage);
                    }
                } catch (error) {
                    console.error(error);
                    requestMessage.channel.send('Error adding the skin.');
                }
            } else {
            for (const rcon of rconConnections) {
                const rejectMessage = `🟥 **Skin Rejected** 🟥\n\nSkin ID: ${skinId}\nRejected by ${member}`;
                client.channels.cache.get(logs).send(rejectMessage);
			}
            requestMessage.reactions.removeAll().catch(error => console.error('Error removing reactions:', error));

            const pendingSkinIndex = pendingSkins.findIndex(skin => skin.skinId === skinId);
            if (pendingSkinIndex !== -1) {
                pendingSkins.splice(pendingSkinIndex, 1);
                savePendingSkins();
            }
        }
    }
}});

client.login(token);

function addPendingSkin(skinId, userId, requestMessage) {
    const existingSkin = pendingSkins.find(skin => skin.skinId === skinId);
    if (!existingSkin) {
        pendingSkins.push({ skinId: skinId, userId: userId, requestMessageId: requestMessage.id });
        savePendingSkins();
    }
}

function savePendingSkins() {
    fs.writeFile(pendingSkinsFile, JSON.stringify(pendingSkins), (err) => {
        if (err) {
            console.error('Error saving pending skins:', err);
        }
    });
}
