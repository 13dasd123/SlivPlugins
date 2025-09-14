const fs = require('fs');
const { Client } = require('rustrcon');
const { Client: DiscordClient, GatewayIntentBits, ActivityType, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { token, guildId, channelId, servers, nameStatus, cooldown, authorizedRoles, staffRole, pluginSkins, customCommand, logs, bypass_verification_role, urlOnly, adminChannelId } = require('./config.json');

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

const reconnectDelay = 30000;

const startBot = async () => {
    for (const server of servers) {
        connectToServer(server);
    }
};

async function connectToServer(server) {
    const rcon = new Client({
        ip: server.ip,
        port: server.port,
        password: server.password
    });

    rcon.server_name = server.server_name;
    rcon.logs = server.logs;

    rcon.on('connected', () => {
        console.log(`RCON Connection Established for server at ${server.ip}:${server.port}.`);
        rcon.isConnected = true;
    });

    rcon.on('disconnect', () => {
        console.log(`RCON Connection for server at ${server.ip}:${server.port} has been disconnected.`);
        rcon.isConnected = false;
        rcon.disconnect
        setTimeout(() => {
            console.log(`Reconnecting to server at ${server.ip}:${server.port}...`);
            connectToServer(server);
        }, reconnectDelay);
    });

    rcon.on('error', (error) => {
        console.error(`Error with RCON Connection for server at ${server.ip}:${server.port}:`);
        if (!rcon.isConnected) {
            setTimeout(() => {
                console.log(`Reconnecting to server at ${server.ip}:${server.port}...`);
                connectToServer(server);
            }, reconnectDelay);
        }
    });

    try {
        await rcon.login();
        rconConnections.push(rcon);
        rcon.isConnected = true;
    } catch (error) {
        console.error(`Error Establishing RCON Connection for server at ${server.ip}:${server.port}:`);
        rcon.isConnected = false;
        setTimeout(() => {
            console.log(`Reconnecting to server at ${server.ip}:${server.port}...`);
            connectToServer(server);
        }, reconnectDelay);
    }
}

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

    const hasAuthorizedRole = message.member.roles.cache.some(role => authorizedRoles.includes(role.id));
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
                            } else if (pluginSkins === 'skinner') {
                                addSkinCommand = `skinimport  ${pendingSkin.skinId}`;
                            } else if (pluginSkins === 'skinbox') {
                                addSkinCommand = `skinbox.addskin ${pendingSkin.skinId}`;
                            } else if (pluginSkins === 'custom') {
                                addSkinCommand = `${customCommand} ${pendingSkin.skinId}`;
                            }

                            await rcon.send(addSkinCommand);

                            const acceptMessage = `🟩 **Skin Accepted on ${rcon.server_name}** 🟩\nSkin ID: [${pendingSkin.skinId}](https://steamcommunity.com/sharedfiles/filedetails/?id=${pendingSkin.skinId})\nAccepted by ${message.member}`;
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
                    const rejectMessage = `🟥 **Skin Rejected** 🟥\nSkin ID: [${pendingSkin.skinId}](https://steamcommunity.com/sharedfiles/filedetails/?id=${pendingSkin.skinId})\nRejected by ${message.member}`;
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

        const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('accept_skin')
                .setLabel('Aceptar')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('reject_skin')
                .setLabel('Rechazar')
                .setStyle(ButtonStyle.Danger)
        );

        if (urlOnly) {
            if (urlMatch) {
                const skinId = urlMatch[1];
                await message.reply(`Skin with ID ${skinId} added to the pending list. [Skin](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId}).`);
                sendAdminRequest(skinId, message.author.id);
            } else {
                const reply = await message.reply('Invalid format. You must send the workshop link ensuring the ID numbers are at the end of the URL.');
                setTimeout(() => {
                    message.delete();
                    reply.delete();
                }, 10000); 
            } 
        } else {
        if (numberMatch) {
            const skinId = numberMatch[0];
            await message.reply(`Skin with ID ${skinId} added to the pending list. [Skin](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId}).`);
            sendAdminRequest(skinId, message.author.id);
        } else if (urlMatch) {
            const skinId = urlMatch[1];
            await message.reply(`Skin with ID ${skinId} added to the pending list. [Skin](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId}).`);
            sendAdminRequest(skinId, message.author.id);
        } else {
            const reply = await message.reply('Invalid format. You must send the skin ID or the workshop link ensuring the ID numbers are at the end of the URL.');
            setTimeout(() => {
                message.delete();
                reply.delete();
            }, 10000); 
        }
    }
    
}}});

client.on('interactionCreate', async interaction => {

    const requestMessage = interaction.message;
    if (!interaction.isButton()) return;
    if (requestMessage) {
        const skinId = requestMessage.content.match(/Skin with ID (\d+)/)[1];
        const pendingSkin = pendingSkins.find(skin => skin.skinId === skinId);
        
   		const member = await interaction.guild.members.fetch(interaction.user.id);

        const isStaffMember = member.roles.cache.has(staffRole);
		const customId = interaction.component.customId;
        
        if (isStaffMember) {
            if (customId === 'accept_skin') {
                try {
                    for (const rcon of rconConnections) {
                        let addSkinCommand = '';
                        if (pluginSkins === 'lskins') {
                            addSkinCommand = `lskins add ${skinId}`;
                        } else if (pluginSkins === 'skincontroller') {
                            addSkinCommand = `addskin ${skinId}`;
                        } else if (pluginSkins === 'skinner') {
                            addSkinCommand = `skinimport  ${skinId}`;
                        } else if (pluginSkins === 'skinbox') {
                            addSkinCommand = `skinbox.addskin ${skinId}`;
                        } else if (pluginSkins === 'custom') {
                            addSkinCommand = `${customCommand} ${skinId}`;
                        }
                        await rcon.send(addSkinCommand);

                        const acceptMessage = `🟩 **Skin Accepted on ${rcon.server_name}** 🟩\n\nSkin ID: [${skinId}](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId})\nAccepted by ${member}`;
                        client.channels.cache.get(logs).send(acceptMessage);
                    }
                } catch (error) {
                    console.error(error);
                    requestMessage.channel.send('Error adding the skin.');
                }
            } else if (customId === 'reject_skin') {
            for (const rcon of rconConnections) {
                const rejectMessage = `🟥 **Skin Rejected** 🟥\n\nSkin ID: [${skinId}](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId})\nRejected by ${member}`;
                client.channels.cache.get(logs).send(rejectMessage);
			}
            const pendingSkinIndex = pendingSkins.findIndex(skin => skin.skinId === skinId);
            if (pendingSkinIndex !== -1) {
                pendingSkins.splice(pendingSkinIndex, 1);
                savePendingSkins();
            }
        }
        await interaction.reply({ content: 'The action has been performed. Deleting the message in 30 seconds.', ephemeral: true });
        setTimeout(() => {
            if (interaction.message.deletable) {
                interaction.message.delete().catch(error => console.error('Error when trying to delete the message:', error));
            }
        }, 30000);
    }
}});

client.login(token);

function addPendingSkin(skinId, userId, requestMessage) {
    const existingSkin = pendingSkins.find(skin => skin.skinId === skinId);
    if (!existingSkin) {
        pendingSkins.push({ skinId: skinId, userId: userId });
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

async function sendAdminRequest(skinId, userId) {
    const adminChannel = await client.channels.fetch(adminChannelId);

    const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('accept_skin')
                .setLabel('Accept')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('reject_skin')
                .setLabel('Reject')
                .setStyle(ButtonStyle.Danger)
        );

    const adminMessageContent = `A user has requested this Skin with ID ${skinId}. Do you want to reject or accept it? [Skin](https://steamcommunity.com/sharedfiles/filedetails/?id=${skinId}).`;

    adminChannel.send({ content: adminMessageContent, components: [row] });

    addPendingSkin(skinId, userId);

}
