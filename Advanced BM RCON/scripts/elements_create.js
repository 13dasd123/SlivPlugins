function main() {
    waitUntilElementExists("#RCONPlayerPage").then(async function (result) {
        //Setup
        removeBPPlusElements();
        await new Promise((r) => setTimeout(r, 200));

        //Getting Elements
        playerPage = document.getElementById("RCONPlayerPage");
        row = document.querySelector("#RCONPlayerPage > div.row");
        playerData = playerPage.childNodes[1].childNodes[0].childNodes[1].childNodes[1].childNodes[0];
        steamID = playerData.children[1].children[0].getAttribute("href").match("[0-9]+$")[0];
        Name = document.querySelector("#RCONPlayerPage > h1");
        profilePicture = addPlayerDataElement("img", "", playerPage);

        //Header (Picture, Name, Current Server, Joined)
        headContainer = addPlayerDataElement("div", "", playerPage);
        headContainer.appendChild(Name);
        headContainer.appendChild(profilePicture);
        headContainer.classList.add("advancedbm-headcontainer");
        Name.before(profilePicture);
        Name.classList.add("advancedbm-name");
        profilePicture.classList.add("advancedbm-profilepicture");
        onlineServer = addPlayerDataElement("h4", "Current Server:", playerPage);
        onlineServer.classList.add("advancedbm-onlineserver");
        serverip = addPlayerDataElement("h4", "Current Server's IP:", playerPage);
        serverip.classList.add("advancedbm-onlineserver");
        joined = addPlayerDataElement("h4", "Joined:", playerPage);
        joined.classList.add("advancedbm-onlineserver");
        row.before(headContainer);
        row.before(onlineServer);
        row.before(serverip);
        row.before(joined);

        //Profile Container
        ProfileContainer = addPlayerDataElement("div", "", playerData);
        addPlayerDataElement("p", "", ProfileContainer);
        addPlayerDataElement("dt", "Steam Profile Visibility:", ProfileContainer);
        profileStateElm = addPlayerDataElement("dd", "Loading...", ProfileContainer);
        addPlayerDataElement("dt", "Steam Account created:", ProfileContainer);
        steamAccountCreatedElm = addPlayerDataElement("dd", "Loading...", ProfileContainer);
        addPlayerDataElement("dt", "BM Account Created:", ProfileContainer);
        BMAccountCreatedElm = addPlayerDataElement("dd", "Loading...", ProfileContainer);
        chrome.storage.local.get(["rustadmin", "serverarmour", "rustbanned"], function (settings) {
            if (settings.rustadmin == true) {
                rustadminLabel = addPlayerDataElement("dt", "RustAdmin Bans:", ProfileContainer);
                rustadmin = addPlayerDataElement("dd", "", ProfileContainer);
                rustadminlink = addPlayerDataElement("a", "Click to check", rustadmin);
                rustadminlink.href = `https://www.rustadmin.com/playerBans-${steamID}`;
                rustadminlink.setAttribute("target", "_blank");
            }
            if (settings.serverarmour == true) {
                serverarmourLabel = addPlayerDataElement("dt", "ServerArmour Profile:", ProfileContainer);
                serverarmour = addPlayerDataElement("dd", "", ProfileContainer);
                serverarmourlink = addPlayerDataElement("a", "Click to check", serverarmour);
                serverarmourlink.href = `https://io.serverarmour.com/profile/${steamID}`;
                serverarmourlink.setAttribute("target", "_blank");
            }
            if (settings.rustbanned == true) {
                rustbannedLabel = addPlayerDataElement("dt", "RustBanned Profile:", ProfileContainer);
                rustbanned = addPlayerDataElement("dd", "", ProfileContainer);
                rustbannedlink = addPlayerDataElement("a", "Click to check", rustbanned);
                rustbannedlink.href = `https://rustbanned.com/profile.php?id=${steamID}`;
                rustbannedlink.setAttribute("target", "_blank");
            }
        });

        //Bans Container
        BansContainer = addPlayerDataElement("div", "", playerData);
        addPlayerDataElement("p", "", BansContainer);
        gamebanTitle = addPlayerDataElement("dt", "Rust EAC Ban:", BansContainer);
        gameBanElm = addPlayerDataElement("dd", "Loading...", BansContainer);
        addPlayerDataElement("dt", "EAC Banned friends:", BansContainer);
        gameBanFriendsElm = addPlayerDataElement("dd", "", BansContainer);
        clickForGameBan = addPlayerDataElement("a", "Click to check", gameBanFriendsElm);
        clickForGameBan.onclick = function () {
            SetFriendBan(gameBanFriendsElm);
            gameBanFriendsElm.innerText = "Loading...";
        };
        addPlayerDataElement("dt", "EAC Banned IPs:", BansContainer);
        bannedidentifiersElm = addPlayerDataElement("dd", "", BansContainer);
        bannedidentifiersclick = addPlayerDataElement("a", "Click to check", bannedidentifiersElm);
        bannedidentifiersclick.onclick = function () {
            SetIdentifierBan(getCurrentBMUserID(), bannedidentifiersElm);
            bannedidentifiersElm.innerText = "Loading...";
        };
        addPlayerDataElement("dt", "BM Banned IPs:", BansContainer);
        bmbannedidentifiersElm = addPlayerDataElement("dd", "", BansContainer);
        bmbannedipsClick = addPlayerDataElement("a", "Click to check", bmbannedidentifiersElm);
        bmbannedipsClick.onclick = function () {
            SetIdentifierBMBan(getCurrentBMUserID(), bmbannedidentifiersElm);
            bmbannedidentifiersElm.innerText = "Loading...";
        };

        //Activity Log Container
        ActivityContainer = addPlayerDataElement("div", "", playerData);
        addPlayerDataElement("p", "", ActivityContainer);
        addPlayerDataElement("dt", "Kills:", ActivityContainer);
        killsElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
        addPlayerDataElement("dt", "Deaths:", ActivityContainer);
        deathsElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
        addPlayerDataElement("dt", "K/D:", ActivityContainer);
        kdElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
        addPlayerDataElement("dt", "Reports:", ActivityContainer);
        reportsElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
        chrome.storage.local.get(["arkan", "guardian"], function (settings) {
            if (settings.arkan == true) {
                addPlayerDataElement("p", "", ActivityContainer);
                addPlayerDataElement("dt", "Norecoil Violations:", ActivityContainer);
                norecoilElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Aimbot Violations:", ActivityContainer);
                aimbotElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
            }
            if (settings.guardian == true) {
                addPlayerDataElement("p", "", ActivityContainer);
                addPlayerDataElement("dt", "Recoil Violations:", ActivityContainer);
                recoilElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Aim Violations:", ActivityContainer);
                aimElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Server Violations:", ActivityContainer);
                serverElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Melee Rate Violations:", ActivityContainer);
                meleerateElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Gravity Violations:", ActivityContainer);
                gravityElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Trajectory Violations:", ActivityContainer);
                trajectoryElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Stash Violations:", ActivityContainer);
                stashElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
                addPlayerDataElement("dt", "Flood Violations:", ActivityContainer);
                floodElm = addPlayerDataElement("dd", "Loading...", ActivityContainer);
            }
            SetActivity();
        });

        //Playtime Container
        PlaytimeContainer = addPlayerDataElement("div", "", playerData);
        addPlayerDataElement("p", "", PlaytimeContainer);
        addPlayerDataElement("dt", "Rust servers played:", PlaytimeContainer);
        serversPlayedElm = addPlayerDataElement("dd", "Loading...", PlaytimeContainer);
        addPlayerDataElement("dt", "Rust BM playtime:", PlaytimeContainer);
        playtimeElm = addPlayerDataElement("dd", "Loading...", PlaytimeContainer);
        addPlayerDataElement("dt", "Aim train playtime:", PlaytimeContainer);
        aimTrainPlaytimeElm = addPlayerDataElement("dd", "Loading...", PlaytimeContainer);
        addPlayerDataElement("dt", "Your servers Playtime:", PlaytimeContainer);
        organizationPlaytimeElm = addPlayerDataElement("dd", "Loading...", PlaytimeContainer);

        //Stats Container
        StatsContainer = addPlayerDataElement("div", "", playerData);
        chrome.storage.local.get(["stats"], function (settings) {
            if (settings.stats == true) {
                addPlayerDataElement("p", "", StatsContainer);
                addPlayerDataElement("dt", "Kills:", StatsContainer);
                killcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "Deaths:", StatsContainer);
                deathcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "K/D:", StatsContainer);
                kdcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "Bullets Fired:", StatsContainer);
                bulletfiredcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "Bullets Hit:", StatsContainer);
                bullethitcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "Headshot:", StatsContainer);
                headshotcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "Achievements:", StatsContainer);
                achievementcount = addPlayerDataElement("dd", "Loading...", StatsContainer);
                addPlayerDataElement("dt", "More stats:", StatsContainer);
                morelink = addPlayerDataElement("dd", "", StatsContainer);
                moreurl = addPlayerDataElement("a", "Click to Check", morelink);
                moreurl.href = `https://ruststats.gg/rust-stats/user/${steamID}`;
                moreurl.setAttribute("target", "_blank");
                SetStats();
            }
        });

        //Collapsable div
        div = addPlayerDataElement("div", "", row.childNodes[0]);
        row.childNodes[0].childNodes[1].after(div);
        h2 = addPlayerDataElement("h2", "", div);
        h2.classList.add("css-1xs030v");
        span = addPlayerDataElement("span", "", h2);
        i = addPlayerDataElement("i", "", span);
        i.classList.add("glyphicon");
        i.classList.add("glyphicon-chevron-right");
        i.classList.add("css-a52oks");
        span.innerHTML += "Ban Information (Advanced BM RCON)";
        collapse = addPlayerDataElement("div", "", div);
        collapse.style.display = "block";
        EACBANINFO = addPlayerDataElement("div", "", collapse);
        FRIENDEACBANINFO = addPlayerDataElement("div", "", collapse);
        IDENTIFIEREACBANINFO = addPlayerDataElement("div", "", collapse);
        IDENTIFIERBMBANINFO = addPlayerDataElement("div", "", collapse);

        span.onclick = function () {
            if (collapse.style.display == "block") {
                collapse.style.display = "none";
                span.childNodes[0].classList.remove("css-a52oks");
                span.childNodes[0].classList.add("css-19likfw");
            } else if (collapse.style.display == "none") {
                collapse.style.display = "block";
                span.childNodes[0].classList.remove("css-19likfw");
                span.childNodes[0].classList.add("css-a52oks");
            }
        };

        //Start requests
        SetDefaults();
    });
}
