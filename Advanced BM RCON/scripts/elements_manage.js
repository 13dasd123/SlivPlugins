function getCurrentBMUserID() {
    currentUrl = window.location.href;
    return currentUrl.match("players/[0-9]+/*")[0].replace("players/", "");
}

const waitUntilElementExists = (DOMSelector, MAX_TIME = 10000) => {
    let timeout = 0;

    const waitForContainerElement = (resolve, reject) => {
        const container = document.querySelector(DOMSelector);
        timeout += 30;
        if (timeout >= MAX_TIME) reject("Advanced BM RCON: Element not found");
        if (!container || container.length === 0) {
            setTimeout(waitForContainerElement.bind(this, resolve, reject), 30);
        } else {
            resolve(container);
        }
    };

    return new Promise((resolve, reject) => {
        waitForContainerElement(resolve, reject);
    });
};

function removeBPPlusElements() {
    const elements = document.getElementsByClassName("advanced-bm-rcon");
    while (elements.length > 0) elements[0].remove();
}

function addPlayerDataElement(typeOfElement, content, addElementTo) {
    let newElement = document.createElement(typeOfElement);
    newElement.className = "advanced-bm-rcon";
    newElement.appendChild(document.createTextNode(content));
    addElementTo.appendChild(newElement);
    return addElementTo.lastChild;
}

let pageUrl = window.location.href;

function runIfOnRconPage() {
    if (pageUrl != window.location.href) {
        if (window.location.href.match("players/[0-9]+/*$") != null) {
            main();
        }
        pageUrl = window.location.href;
    }
}

let t = setInterval(runIfOnRconPage, 100);

main();
