chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    sendResponse("{}");
    chrome.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
        if (request.type == "GetBan") {
            const response = await (await fetch(`https://rustbans.com/api/${request.steamid}`)).json();
            chrome.tabs.sendMessage(tabs[0].id, { type: "Ban", response: response });
        } else if (request.type == "GetSteam") {
            chrome.storage.local.get(["steamapitoken"], async function (settings) {
                const response = await (
                    await (
                        await fetch(
                            `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${settings.steamapitoken}&steamids=${request.steamid}`
                        )
                    ).json()
                )["response"]["players"]["0"];
                chrome.tabs.sendMessage(tabs[0].id, { type: "Steam", response: response });
            });
        } else if (request.type == "GetFriendBan") {
            chrome.storage.local.get(["steamapitoken"], async function (settings) {
                const response = await (
                    await fetch(
                        `https://api.steampowered.com/ISteamUser/GetFriendList/v0001/?key=${settings.steamapitoken}&steamid=${request.steamid}&relationship=friend`
                    )
                ).json();
                if (response["friendslist"]) {
                    if (response["friendslist"]["friends"].length > 0) {
                        const friendsList = response["friendslist"]["friends"];
                        let friends = [];
                        let responses = [];

                        for (const friend of friendsList) {
                            friends.push(friend["steamid"]);
                        }

                        while (friends.length != 0) {
                            const toFetch = friends.splice(0, 20);
                            const friendResponse = await (await fetch(`https://rustbans.com/api/${toFetch.join(",")}`)).json();
                            if (toFetch.length == 1) {
                                responses.push(friendResponse);
                            } else {
                                for (const ban of friendResponse) {
                                    responses.push(ban);
                                }
                            }
                        }

                        chrome.tabs.sendMessage(tabs[0].id, { type: "FriendBan", response: responses });
                        return;
                    }
                }

                chrome.tabs.sendMessage(tabs[0].id, { type: "FriendBan", private: true });
            });
        } else if (request.type == "GetActivity") {
            chrome.storage.local.get(["bmapitoken"], async function (settings) {
                let responses = [];
                await FetchActivity(
                    `https://api.battlemetrics.com/activity?tagTypeMode=and&filter[types][blacklist]=event:query&filter[players]=${request.bmid}&include=organization,user&page[size]=1000&access_token=${settings.bmapitoken}`
                );

                async function FetchActivity(url) {
                    const response = await (await fetch(url)).json();
                    responses.push(response["data"]);

                    if (response["links"]["next"]) {
                        await FetchActivity(response["links"]["next"] + `&access_token=${settings.bmapitoken}`);
                    }
                }

                chrome.tabs.sendMessage(tabs[0].id, { type: "Activity", response: responses });
            });
        } else if (request.type == "GetPlayTime") {
            chrome.storage.local.get(["servers", "bmapitoken"], async function (settings) {
                const response = await (await fetch(`https://api.battlemetrics.com/players/${request.bmid}?include=server&fields[server]=name`)).json();
                if (response["errors"]) {
                    const response2 = await (
                        await fetch(
                            `https://api.battlemetrics.com/players/${request.bmid}?include=server&fields[server]=name&access_token=${settings.bmapitoken}`
                        )
                    ).json(); //2 requests to distinguish public and private profiles
                    chrome.tabs.sendMessage(tabs[0].id, { type: "PlayTime", response: response2, servers: settings.servers, private: true });
                } else {
                    chrome.tabs.sendMessage(tabs[0].id, { type: "PlayTime", response: response, servers: settings.servers });
                }
            });
        } else if (request.type == "GetIdentifierBan") {
            chrome.storage.local.get(["bmapitoken"], async function (settings) {
                const relatedIDs = [];
                let players = [];
                let responses = [];

                const response = await (
                    await fetch(
                        `https://api.battlemetrics.com/players/${request.bmid}/relationships/related-identifiers?version=%5E0.1.0&access_token=${settings.bmapitoken}`
                    )
                ).json();

                for (const identifier of response["data"]) {
                    for (const player of identifier["relationships"]["relatedPlayers"]["data"]) {
                        if (!relatedIDs.includes(player["id"])) {
                            relatedIDs.push(player["id"]);
                        }
                    }
                }

                for (const ID of relatedIDs) {
                    const playerinfo = await (
                        await fetch(`https://api.battlemetrics.com/players/${ID}?version=^0.1.0&include=identifier&access_token=${settings.bmapitoken}`)
                    ).json();
                    for (const identifier of playerinfo["included"]) {
                        if (identifier["attributes"]["type"] == "steamID") {
                            players.push(identifier["attributes"]["identifier"]);
                        }
                    }
                }

                while (players.length != 0) {
                    const toFetch = players.splice(0, 20);
                    const relatedResponse = await (await fetch(`https://rustbans.com/api/${toFetch.join(",")}`)).json();

                    if (toFetch.length == 1) {
                        responses.push(relatedResponse);
                    } else {
                        for (const ban of relatedResponse) {
                            responses.push(ban);
                        }
                    }
                }

                chrome.tabs.sendMessage(tabs[0].id, { type: "IdentifierBan", response: responses });
            });
        } else if (request.type == "GetIdentifierBMBan") {
            chrome.storage.local.get(["bmapitoken"], async function (settings) {
                let relatedIDs = [];
                let responses = [];

                const response = await (
                    await fetch(
                        `https://api.battlemetrics.com/players/${request.bmid}/relationships/related-identifiers?version=%5E0.1.0&access_token=${settings.bmapitoken}`
                    )
                ).json();

                for (const identifier of response["data"]) {
                    for (const player of identifier["relationships"]["relatedPlayers"]["data"]) {
                        if (!relatedIDs.includes(player["id"])) {
                            relatedIDs.push(player["id"]);
                        }
                    }
                }

                for (const ID of relatedIDs) {
                    const bans = await (
                        await fetch(`https://api.battlemetrics.com/bans?filter[player]=${ID}&include=user&access_token=${settings.bmapitoken}`)
                    ).json();
                    responses.push(bans);
                }

                chrome.tabs.sendMessage(tabs[0].id, { type: "IdentifierBMBan", response: responses });
            });
        } else if (request.type == "GetStats") {
            chrome.storage.local.get(["steamapitoken"], async function (settings) {
                const fetchstats = await fetch(
                    `https://api.steampowered.com/ISteamUserStats/GetUserStatsForGame/v0002/?appid=252490&key=${settings.steamapitoken}&steamid=${request.steamid}`
                );

                if (fetchstats["ok"] == true) {
                    const response = await fetchstats.json();
                    if (response["playerstats"]["stats"][0]) {
                        chrome.tabs.sendMessage(tabs[0].id, { type: "Stats", response: response });
                        return;
                    }
                }

                chrome.tabs.sendMessage(tabs[0].id, { type: "Stats", private: true });
            });
        } else if (request.type == "GetServers") {
            chrome.storage.local.get(["bmapitoken"], async function (settings) {
                const response = await (
                    await fetch(`https://api.battlemetrics.com/servers?filter[rcon]=true&page[size]=100&access_token=${settings.bmapitoken}`)
                ).json();
                chrome.tabs.sendMessage(tabs[0].id, { type: "Servers", response: response["data"] });
            });
        } else if (request.type == "GetServerIP") {
            const response = await (await fetch(`https://api.battlemetrics.com/servers/${request.serverid}`)).json();
            chrome.tabs.sendMessage(tabs[0].id, { type: "ServerIP", response: response });
        }
    });
});

chrome.runtime.onInstalled.addListener(function () {
    chrome.runtime.openOptionsPage();
});
