document.addEventListener('DOMContentLoaded', function () {
    document.getElementById("save").addEventListener("click", function () {
        SaveData(bmapitoken, steamapitoken, arkan, guardian, serverarmour, rustadmin, stats, rustbanned)
    });
    document.getElementById("clear").addEventListener("click", ClearData);
    document.getElementById("refresh").addEventListener("click", RefreshServers);
    document.getElementById("saveservers").addEventListener("click", SaveServers);
    const bmapitoken = document.getElementById("bmapitoken");
    const steamapitoken = document.getElementById("steamapitoken");
    const arkan = document.getElementById("arkan");
    const guardian = document.getElementById("guardian");
    const serverarmour = document.getElementById("serverarmour");
    const rustadmin = document.getElementById("rustadmin");
    const stats = document.getElementById("stats");
    const rustbanned = document.getElementById("rustbanned");


    chrome.storage.local.get(null, function (settings) {
        if (settings.bmapitoken != "" && settings.bmapitoken != null) {
            bmapitoken.value = settings.bmapitoken;
            steamapitoken.value = settings.steamapitoken;
            arkan.checked = settings.arkan;
            guardian.checked = settings.guardian;
            rustadmin.checked = settings.rustadmin;
            serverarmour.checked = settings.serverarmour;
            rustbanned.checked = settings.rustbanned;
            stats.checked = settings.stats;
        }
    });
});

function SaveData(bmapitoken, steamapitoken, arkan, guardian, serverarmour, rustadmin, stats, rustbanned) {
    if (bmapitoken.value.length < 150) {
        alert("Your BattleMetrics API Token is invalid.");
    }
    else if (steamapitoken.value.length != 32) {
        alert("Your Steam API Token is invalid.");
    }
    else {
        chrome.storage.local.set({ "bmapitoken": bmapitoken.value, "steamapitoken": steamapitoken.value, "arkan": arkan.checked, "serverarmour": serverarmour.checked, "rustbanned": rustbanned.checked, "stats": stats.checked, "guardian": guardian.checked, "rustadmin": rustadmin.checked }, function () {
            alert("Settings saved successfully.");
        });
    }
}

function SaveServers() {
    const serverlist = document.querySelector("#servers").childNodes;
    let serverIDs = [];
    for (const server of serverlist) {
        if (server.tagName == "LI") {
            if (server.childNodes[0].checked == true) {
                serverIDs.push(server.id);
            }
        }
    }

    if (serverIDs.length == 0) {
        alert("Refresh your server list first.");
    }
    else {
        chrome.storage.local.set({ "servers": serverIDs }, function () {
            alert("Your servers are saved successfully.");
            console.log(serverIDs)
        });
    }
}

function RefreshServers() {
    chrome.storage.local.get(['bmapitoken'], async function (settings) {
        if (settings.bmapitoken) {
            chrome.runtime.sendMessage({ "type": "GetServers" });
        }
        else {
            alert("Save your BattleMetrics API Token first.");
        }
    })
}

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    sendResponse('{}');
    if (request.type == "Servers") {
        for (const server of request.response) {
            let s = document.createElement("li");
            s.innerText = server['attributes']['name'];
            s.setAttribute("id", server['id']);

            addToServerList(s);
        }
    }
})

function addToServerList(s) {
    const serverlist = document.querySelector("#servers");
    for (const server of serverlist.childNodes) {
        if (server.id == s.id) {
            server.firstChild.checked = true;
            return;
        }
    }

    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.setAttribute("for", s.id)
    checkbox.checked = true;
    s.appendChild(checkbox)
    s.childNodes[0].before(s.childNodes[1])
    serverlist.appendChild(s)
}

function ClearData() {
    chrome.storage.local.clear();
    location.reload();
}