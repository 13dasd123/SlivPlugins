function SetDefaults() {
    chrome.runtime.sendMessage({ type: "GetBan", steamid: steamID });
    chrome.runtime.sendMessage({ type: "GetSteam", steamid: steamID });
    chrome.runtime.sendMessage({ type: "GetPlayTime", bmid: getCurrentBMUserID() });
}

function SetFriendBan() {
    chrome.runtime.sendMessage({ type: "GetFriendBan", steamid: steamID });
}

function SetActivity() {
    chrome.runtime.sendMessage({ type: "GetActivity", bmid: getCurrentBMUserID() });
}

function SetIdentifierBan() {
    chrome.runtime.sendMessage({ type: "GetIdentifierBan", bmid: getCurrentBMUserID() });
}

function SetIdentifierBMBan() {
    chrome.runtime.sendMessage({ type: "GetIdentifierBMBan", bmid: getCurrentBMUserID() });
}

function SetStats() {
    chrome.runtime.sendMessage({ type: "GetStats", steamid: steamID });
}

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    sendResponse("{}");
    // EAC BAN
    if (request.type == "Ban") {
        let bancount = 0;
        let tempbancount = 0;

        let eacbantitle = addPlayerDataElement("h4", "User's EAC Ban Information:", EACBANINFO);
        let eacbaninfo = addPlayerDataElement("dl", "", EACBANINFO);
        eacbaninfo.classList.add("dl-horizontal");

        for (const ban of request.response) {
            if (ban["Banned"] == true) {
                if (ban["TempBanCheck"] == "Gameban appears temp.") {
                    tempbancount++;
                } else {
                    bancount++;
                }

                addPlayerDataElement("dt", "Steam:", eacbaninfo);
                let urlcontainer = addPlayerDataElement("dd", "", eacbaninfo);
                let url = addPlayerDataElement("a", ban["SteamID64"], urlcontainer);
                url.href = `https://steamcommunity.com/profiles/${ban["SteamID64"]}`;
                url.setAttribute("target", "_blank");

                addPlayerDataElement("dt", "Ban date:", eacbaninfo);
                addPlayerDataElement("dd", dateConvert(parseInt(ban["BanDateMilliseconds"])), eacbaninfo);

                addPlayerDataElement("dt", "TempBanCheck:", eacbaninfo);
                addPlayerDataElement("dd", ban["TempBanCheck"], eacbaninfo);

                addPlayerDataElement("dt", "Tweet Link:", eacbaninfo);
                let tweeturlcontainer = addPlayerDataElement("dd", "", eacbaninfo);
                let tweeturl = addPlayerDataElement("a", "Click to check", tweeturlcontainer);
                tweeturl.href = ban["TweetLink"];
                tweeturl.setAttribute("target", "_blank");

                addPlayerDataElement("hr", "", eacbaninfo);
            }
        }

        gameBanElm.innerText = `${bancount} perm, ${tempbancount} temp`;

        if (bancount == 0 && tempbancount == 0) {
            eacbantitle.remove();
            eacbaninfo.remove();
            gameBanElm.style.color = "LimeGreen";
        } else if (bancount > 0) {
            gameBanElm.style.color = "Red";
        } else if (tempbancount > 0) {
            gameBanElm.style.color = "Yellow";
        }
    }
    // STEAM
    else if (request.type == "Steam") {
        let profile = "";
        let createdDate = "";

        if (request.response["timecreated"]) {
            createdDate = dateConvert(request.response["timecreated"] * 1000);
        } else {
            createdDate = "Unknown";
        }

        if (!request.response["profilestate"]) {
            profile = "Not Configured";
        } else if (request.response["communityvisibilitystate"] == 3) {
            profile = "Public";
        } else {
            profile = "Private";
        }

        profilePicture.src = request.response["avatarmedium"];
        profileStateElm.innerText = profile;
        steamAccountCreatedElm.innerText = createdDate;
    }
    // FRIEND EAC BAN
    else if (request.type == "FriendBan") {
        if (request.private == true) {
            gameBanFriendsElm.innerText = "Private";
            gameBanFriendsElm.style.color = "Yellow";
        } else {
            let bancount = 0;
            let tempbancount = 0;

            let friendeacbantitle = addPlayerDataElement("h4", "User's Friends' EAC Ban Information:", FRIENDEACBANINFO);
            let friendeacbaninfo = addPlayerDataElement("dl", "", FRIENDEACBANINFO);
            friendeacbaninfo.classList.add("dl-horizontal");

            for (bans of request.response) {
                for (ban of bans) {
                    if (ban["Banned"] == true) {
                        if (ban["TempBanCheck"] == "Gameban appears temp.") {
                            tempbancount++;
                        } else {
                            bancount++;
                        }

                        addPlayerDataElement("dt", "Steam:", friendeacbaninfo);
                        let urlcontainer = addPlayerDataElement("dd", "", friendeacbaninfo);
                        let url = addPlayerDataElement("a", ban["SteamID64"], urlcontainer);
                        url.href = `https://steamcommunity.com/profiles/${ban["SteamID64"]}`;
                        url.setAttribute("target", "_blank");

                        addPlayerDataElement("dt", "Ban date:", friendeacbaninfo);
                        addPlayerDataElement("dd", dateConvert(parseInt(ban["BanDateMilliseconds"])), friendeacbaninfo);

                        addPlayerDataElement("dt", "TempBanCheck:", friendeacbaninfo);
                        addPlayerDataElement("dd", ban["TempBanCheck"], friendeacbaninfo);

                        addPlayerDataElement("dt", "Tweet link:", friendeacbaninfo);
                        let tweeturlcontainer = addPlayerDataElement("dd", "", friendeacbaninfo);
                        let tweeturl = addPlayerDataElement("a", "Click to check", tweeturlcontainer);
                        tweeturl.href = ban["TweetLink"];
                        tweeturl.setAttribute("target", "_blank");

                        addPlayerDataElement("hr", "", friendeacbaninfo);
                    }
                }
            }

            gameBanFriendsElm.innerText = `${bancount} perm, ${tempbancount} temp`;

            if (bancount == 0 && tempbancount == 0) {
                friendeacbantitle.remove();
                friendeacbaninfo.remove();
                gameBanFriendsElm.style.color = "LimeGreen";
            } else {
                gameBanFriendsElm.style.color = "Yellow";
            }
        }
    }
    // ACTIVITY
    else if (request.type == "Activity") {
        let reports = 0;
        let reports24h = 0;
        let kills = 0;
        let kills24h = 0;
        let deaths = 0;
        let deaths24h = 0;

        let norecoil = 0;
        let norecoil24h = 0;
        let aimbot = 0;
        let aimbot24h = 0;

        let recoil = 0;
        let recoil24h = 0;
        let aim = 0;
        let aim24h = 0;
        let server = 0;
        let server24h = 0;
        let meleerate = 0;
        let meleerate24h = 0;
        let gravity = 0;
        let gravity24h = 0;
        let trajectory = 0;
        let trajectory24h = 0;
        let stash = 0;
        let stash24h = 0;
        let flood = 0;
        let flood24h = 0;

        for (const response of request.response) {
            for (const activity of response) {
                if (activity["attributes"]["messageType"] == "rustLog:playerReport") {
                    if (activity["attributes"]["data"]["forPlayerId"] == getCurrentBMUserID()) {
                        reports++;
                        if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                            reports24h++;
                        }
                    }
                } else if (activity["attributes"]["messageType"] == "rustLog:playerDeath:PVP") {
                    if (activity["attributes"]["data"]["killer_id"] == getCurrentBMUserID()) {
                        kills++;
                        if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                            kills24h++;
                        }
                    } else if (activity["attributes"]["data"]["player_id"] == getCurrentBMUserID()) {
                        deaths++;
                        if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                            deaths24h++;
                        }
                    }
                } else if (activity["attributes"]["messageType"] == "unknown") {
                    if (typeof norecoilElm !== "undefined" && typeof aimbotElm !== "undefined") {
                        if (activity["attributes"]["message"].startsWith("[Arkan] No Recoil probable violation")) {
                            norecoil++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                norecoil24h++;
                            }
                        } else if (activity["attributes"]["message"].startsWith("[Arkan] AIMBOT probable violation")) {
                            if (!activity["attributes"]["message"].includes(`Target: ${Name.innerText}`)) {
                                //partial fix for bm showing aimbot violations in target's activity log
                                aimbot++;
                                if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                    aimbot24h++;
                                }
                            }
                        }
                    }
                    if (typeof recoilElm !== "undefined" && typeof floodElm !== "undefined") {
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Recoil): ")) {
                            recoil++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                recoil24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Aim): ")) {
                            aim++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                aim24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Server): ")) {
                            server++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                server24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Melee Rate): ")) {
                            meleerate++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                meleerate24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Gravity): ")) {
                            gravity++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                gravity24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Trajectory): ")) {
                            trajectory++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                trajectory24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiCheat(Stash): ")) {
                            stash++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                stash24h++;
                            }
                        }
                        if (activity["attributes"]["message"].includes(" for AntiFlood")) {
                            flood++;
                            if (IsWithin24hours(activity["attributes"]["timestamp"])) {
                                flood24h++;
                            }
                        }
                    }
                }
            }
        }

        let kd = "";

        if (kills == 0 && deaths == 0) {
            kd += "-";
            kdElm.style.color = "LimeGreen";
        } else if (kills > 0 && deaths == 0) {
            kd += kills;
            setColor(kdElm, kills, 1.5, 3, 4, 5);
        } else {
            kd += `${(kills / deaths).toFixed(2)}`;
            setColor(kdElm, kills / deaths, 1.5, 3, 4, 5);
        }

        if (kills24h == 0 && deaths24h == 0) {
            kd += " (- last 24h)";
        } else if (kills24h > 0 && deaths24h == 0) {
            kd += ` (${kills24h} last 24h)`;
        } else {
            kd += ` (${(kills24h / deaths24h).toFixed(2)} last 24h)`;
        }

        killsElm.innerText = `${kills} (${kills24h} last 24h)`;
        deathsElm.innerText = `${deaths} (${deaths24h} last 24h)`;
        kdElm.innerText = kd;
        reportsElm.innerText = `${reports} (${reports24h} last 24h)`;
        setColor(reportsElm, reports, 0, 3, 5);
        if (typeof norecoilElm !== "undefined" && typeof aimbotElm !== "undefined") {
            norecoilElm.innerText = `${norecoil} (${norecoil24h} last 24h)`;
            aimbotElm.innerText = `${aimbot} (${aimbot24h} last 24h)`;
            setColor(aimbotElm, aimbot, 0, 1, 2);
            setColor(norecoilElm, norecoil, 0, 3, 5);
        }
        if (typeof recoilElm !== "undefined" && typeof floodElm !== "undefined") {
            recoilElm.innerText = `${recoil} (${recoil24h} last 24h)`;
            aimElm.innerText = `${aim} (${aim24h} last 24h)`;
            serverElm.innerText = `${server} (${server24h} last 24h)`;
            meleerateElm.innerText = `${meleerate} (${meleerate24h} last 24h)`;
            gravityElm.innerText = `${gravity} (${gravity24h} last 24h)`;
            trajectoryElm.innerText = `${trajectory} (${trajectory24h} last 24h)`;
            stashElm.innerText = `${stash} (${stash24h} last 24h)`;
            floodElm.innerText = `${flood} (${flood24h} last 24h)`;
            setColor(recoilElm, recoil, 0, 1, 3);
            setColor(aimElm, aim, 0, 1, 3);
            setColor(serverElm, server, 0, 1, 3);
            setColor(meleerateElm, meleerate, 0, 1, 3);
            setColor(gravityElm, gravity, 0, 1, 3);
            setColor(trajectoryElm, trajectory, 0, 1, 3);
            setColor(stashElm, stash, 0, 1, 3);
            setColor(floodElm, flood, 0, 1, 3);
        }
    }
    // PLAYTIME
    else if (request.type == "PlayTime") {
        if (request.private == true) {
            let organizationplaytime = 0;
            for (const server of request.response["included"]) {
                if (server["relationships"]["game"]["data"]["id"] == "rust") {
                    if (request.servers) {
                        if (request.servers.includes(server["id"])) {
                            organizationplaytime += server["meta"]["timePlayed"] / 3600;
                        }
                    }
                }
            }
            serversPlayedElm.innerText = "Private";
            playtimeElm.innerText = "Private";
            aimTrainPlaytimeElm.innerText = "Private";
            if (request.servers) {
                organizationPlaytimeElm.innerText = organizationplaytime.toFixed(1) + " hours";
            } else {
                organizationPlaytimeElm.innerText = "Not set.";
            }
            BMAccountCreatedElm.innerText = "Private";
            onlineServer.innerText += " Private";
            joined.innerText += " Private";

            serversPlayedElm.style.color = "Red";
            playtimeElm.style.color = "Red";
            aimTrainPlaytimeElm.style.color = "Red";
            setPlayTimeColor(organizationPlaytimeElm, organizationplaytime, 5, 15, 50);
            BMAccountCreatedElm.style.color = "Red";
        } else {
            let playtime = 0;
            let aimtrainplaytime = 0;
            let organizationplaytime = 0;
            let servercount = 0;

            let online = false;
            let onlineserver = "";
            let serverid = "";
            let joineddate = "";

            for (const server of request.response["included"]) {
                if (server["relationships"]["game"]["data"]["id"] == "rust") {
                    const serverName = server["attributes"]["name"].toLowerCase();
                    playtime += server["meta"]["timePlayed"] / 3600;
                    servercount++;

                    if (serverName.includes("ukn") || serverName.includes("aim")) {
                        aimtrainplaytime += server["meta"]["timePlayed"] / 3600;
                    }

                    if (request.servers) {
                        if (request.servers.includes(server["id"])) {
                            organizationplaytime += server["meta"]["timePlayed"] / 3600;
                        }
                    }

                    if (server["meta"]["online"] == true) {
                        online = true;
                        onlineserver = server["attributes"]["name"];
                        serverid = server["id"];
                        joineddate = timeSince(server["meta"]["lastSeen"]);
                    }
                }
            }

            BMAccountCreatedElm.innerText = dateConvert(request.response["data"]["attributes"]["createdAt"]);

            if (request.response["included"].length >= 250) {
                serversPlayedElm.innerText = servercount + " (inaccurate)";
                playtimeElm.innerText = playtime.toFixed(1) + " hours (inaccurate)";
                aimTrainPlaytimeElm.innerText = aimtrainplaytime.toFixed(1) + " hours (inaccurate)";
                organizationPlaytimeElm.innerText = organizationplaytime.toFixed(1) + " hours (inaccurate)";
            } else {
                serversPlayedElm.innerText = servercount;
                playtimeElm.innerText = playtime.toFixed(1) + " hours";
                aimTrainPlaytimeElm.innerText = aimtrainplaytime.toFixed(1) + " hours";
                if (request.servers) {
                    organizationPlaytimeElm.innerText = organizationplaytime.toFixed(1) + " hours";
                } else {
                    organizationPlaytimeElm.innerText = "Not set.";
                }
            }

            if (online == true) {
                onlineServer.innerText += " " + onlineserver;
                joined.innerText += " " + joineddate;
                chrome.runtime.sendMessage({ type: "GetServerIP", serverid: serverid });
            } else {
                onlineServer.innerText += " Offline";
                joined.innerText += " -";
                serverip.innerText += " -";
            }

            setPlayTimeColor(serversPlayedElm, servercount, 15, 25, 50);
            setPlayTimeColor(playtimeElm, playtime, 100, 250, 750);
            setPlayTimeColor(aimTrainPlaytimeElm, aimtrainplaytime, 5, 25, 100);
            setPlayTimeColor(organizationPlaytimeElm, organizationplaytime, 5, 15, 50);
        }
    } else if (request.type == "IdentifierBan") {
        let bancount = 0;
        let tempbancount = 0;

        let identifiereacbantitle = addPlayerDataElement("h4", "User's IPs' EAC Ban Information:", IDENTIFIEREACBANINFO);
        let identifiereacbaninfo = addPlayerDataElement("dl", "", IDENTIFIEREACBANINFO);
        identifiereacbaninfo.classList.add("dl-horizontal");

        for (bans of request.response) {
            for (ban of bans) {
                if (ban["Banned"] == true) {
                    if (ban["TempBanCheck"] == "Gameban appears temp.") {
                        tempbancount++;
                    } else {
                        bancount++;
                    }

                    addPlayerDataElement("dt", "Steam:", identifiereacbaninfo);
                    let urlcontainer = addPlayerDataElement("dd", "", identifiereacbaninfo);
                    let url = addPlayerDataElement("a", ban["SteamID64"], urlcontainer);
                    url.href = `https://steamcommunity.com/profiles/${ban["SteamID64"]}`;
                    url.setAttribute("target", "_blank");

                    addPlayerDataElement("dt", "Ban date:", identifiereacbaninfo);
                    addPlayerDataElement("dd", dateConvert(parseInt(ban["BanDateMilliseconds"])), identifiereacbaninfo);

                    addPlayerDataElement("dt", "TempBanCheck:", identifiereacbaninfo);
                    addPlayerDataElement("dd", ban["TempBanCheck"], identifiereacbaninfo);

                    addPlayerDataElement("dt", "Tweet link:", identifiereacbaninfo);
                    let tweeturlcontainer = addPlayerDataElement("dd", "", identifiereacbaninfo);
                    let tweeturl = addPlayerDataElement("a", "Click to check", tweeturlcontainer);
                    tweeturl.href = ban["TweetLink"];
                    tweeturl.setAttribute("target", "_blank");

                    addPlayerDataElement("hr", "", identifiereacbaninfo);
                }
            }
        }

        bannedidentifiersElm.innerText = `${bancount} perm, ${tempbancount} temp`;

        if (bancount == 0 && tempbancount == 0) {
            identifiereacbantitle.remove();
            identifiereacbaninfo.remove();
            bannedidentifiersElm.style.color = "LimeGreen";
        } else if (bancount + tempbancount == 1) {
            bannedidentifiersElm.style.color = "Yellow";
        } else if (bancount + tempbancount <= 2) {
            bannedidentifiersElm.style.color = "OrangeRed";
        } else if (bancount + tempbancount > 2) {
            bannedidentifiersElm.style.color = "Red";
        }
    } else if (request.type == "IdentifierBMBan") {
        let identifierbmbantitle = addPlayerDataElement("h4", "User's IPs' BM Ban Information:", IDENTIFIERBMBANINFO);
        let identifierbmbaninfo = addPlayerDataElement("dl", "", IDENTIFIERBMBANINFO);
        identifierbmbaninfo.classList.add("dl-horizontal");

        let bancount = 0;
        for (const player of request.response) {
            if (player["data"].length > 0) {
                bancount++;

                addPlayerDataElement("dt", "BM Profile:", identifierbmbaninfo);
                let urlcontainer1 = addPlayerDataElement("dd", "", identifierbmbaninfo);
                let url1 = addPlayerDataElement("a", player["data"]["0"]["meta"]["player"], urlcontainer1);
                url1.href = `https://www.battlemetrics.com/rcon/players/${player["data"]["0"]["relationships"]["player"]["data"]["id"]}`;
                url1.setAttribute("target", "_blank");

                addPlayerDataElement("dt", "Reason:", identifierbmbaninfo);
                addPlayerDataElement("dd", player["data"]["0"]["attributes"]["reason"], identifierbmbaninfo);

                addPlayerDataElement("dt", "Note:", identifierbmbaninfo);
                addPlayerDataElement("dd", player["data"]["0"]["attributes"]["note"], identifierbmbaninfo);

                addPlayerDataElement("dt", "Ban date:", identifierbmbaninfo);
                addPlayerDataElement("dd", dateConvert(player["data"]["0"]["attributes"]["timestamp"]), identifierbmbaninfo);

                addPlayerDataElement("dt", "Go to ban:", identifierbmbaninfo);
                let urlcontainer2 = addPlayerDataElement("dd", "", identifierbmbaninfo);
                let url2 = addPlayerDataElement("a", "Click to check", urlcontainer2);
                url2.href = `https://www.battlemetrics.com/rcon/bans?filter[search]=${player["data"]["0"]["attributes"]["id"]}`;
                url2.setAttribute("target", "_blank");

                addPlayerDataElement("hr", "", identifierbmbaninfo);
            }
        }

        bmbannedidentifiersElm.innerText = bancount;

        if (bancount == 0) {
            identifierbmbantitle.remove();
            identifierbmbaninfo.remove();
            bmbannedidentifiersElm.style.color = "LimeGreen";
        } else if (bancount == 1) {
            bmbannedidentifiersElm.style.color = "OrangeRed";
        } else if (bancount > 1) {
            bmbannedidentifiersElm.style.color = "Red";
        }
    } else if (request.type == "Stats") {
        if (request.private == true) {
            killcount.innerText = "Private";
            deathcount.innerText = "Private";
            kdcount.innerText = "Private";
            bulletfiredcount.innerText = "Private";
            bullethitcount.innerText = "Private";
            headshotcount.innerText = "Private";
            achievementcount.innerText = "Private";
        } else {
            let kill_player;
            let deaths;
            let headshots;
            let bullet_fired;
            let bullet_hit_player;

            for (const stat of request.response["playerstats"]["stats"]) {
                if (stat["name"] == "kill_player") {
                    kill_player = stat["value"];
                }
                if (stat["name"] == "deaths") {
                    deaths = stat["value"];
                }
                if (stat["name"] == "headshot") {
                    headshots = stat["value"];
                }
                if (stat["name"] == "bullet_fired") {
                    bullet_fired = stat["value"];
                }
                if (stat["name"] == "bullet_hit_player") {
                    bullet_hit_player = stat["value"];
                }
            }

            killcount.innerText = kill_player;
            deathcount.innerText = deaths;
            kdcount.innerText = (kill_player / deaths).toFixed(2);
            bulletfiredcount.innerText = bullet_fired;
            bullethitcount.innerText = `${bullet_hit_player} (${((bullet_hit_player / bullet_fired) * 100).toFixed(2)}%)`;
            headshotcount.innerText = `${headshots} (${((headshots / bullet_hit_player) * 100).toFixed(2)}%)`;
            achievementcount.innerText = `${request.response["playerstats"]["achievements"].length} / 72`;
        }
    } else if (request.type == "ServerIP") {
        serverip.innerText += " " + request.response["data"]["attributes"]["ip"] + ":" + request.response["data"]["attributes"]["port"];
    }
});

function setColor(elm, value, greenvalue, yellowvalue, orangevalue) {
    if (value <= greenvalue) {
        elm.style.color = "LimeGreen";
    } else if (value <= yellowvalue) {
        elm.style.color = "Yellow";
    } else if (value <= orangevalue) {
        elm.style.color = "Orange";
    } else {
        elm.style.color = "Red";
    }
}

function setPlayTimeColor(elm, value, redvalue, orangevalue, yellowvalue) {
    if (value <= redvalue) {
        elm.style.color = "Red";
    } else if (value <= orangevalue) {
        elm.style.color = "OrangeRed";
    } else if (value <= yellowvalue) {
        elm.style.color = "Yellow";
    } else {
        elm.style.color = "LimeGreen";
    }
}

function dateConvert(date) {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const profileCreated = new Date(date);
    return `${profileCreated.getDate()} ${months[profileCreated.getMonth()]} ${profileCreated.getFullYear()} (${timeSince(date)})`;
}

function timeSince(date) {
    var seconds = Math.floor((new Date() - new Date(date)) / 1000);
    var interval = seconds / 31536000;

    if (interval > 1) {
        return interval.toFixed(1) + " year(s) ago";
    }
    interval = seconds / 2592000;
    if (interval > 1) {
        return interval.toFixed(1) + " month(s) ago";
    }
    interval = seconds / 86400;
    if (interval > 1) {
        return Math.floor(interval) + " day(s) ago";
    }
    interval = seconds / 3600;
    if (interval > 1) {
        return interval.toFixed(1) + " hour(s) ago";
    }
    interval = seconds / 60;
    if (interval > 1) {
        return Math.floor(interval) + " minute(s) ago";
    }
    return Math.floor(seconds) + " second(s) ago";
}

function IsWithin24hours(date) {
    let datetime = new Date(date);
    let timeStamp = Math.round(new Date().getTime() / 1000);
    let timeStampYesterday = timeStamp - 24 * 3600;
    return datetime >= new Date(timeStampYesterday * 1000).getTime();
}
