
/* =========================================
   SOLDIER AI - FINAL FRONTEND JAVASCRIPT
   SECURE BACKEND CONNECTION
========================================= */


/* 1. BACKEND CONFIGURATION */

const API_URL = "/api/chat";


/* 2. HTML ELEMENTS */

const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

const messagesContainer =
    document.getElementById("messagesContainer");

const welcomeScreen =
    document.getElementById("welcomeScreen");

const newChatBtn =
    document.getElementById("newChatBtn");


/* 3. CHAT HISTORY */

let chatHistory = [];


/* 4. MARKDOWN FORMATTER */

function formatMarkdown(text) {

    function escapeHTML(value) {
        return value.replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    const lines = text.split("\n");

    let html = "";
    let listType = null;

    function closeList() {
        if (listType) {
            html += `</${listType}>`;
            listType = null;
        }
    }

    lines.forEach(originalLine => {

        let line = escapeHTML(originalLine.trim());

        if (!line) {
            closeList();
            return;
        }

        // Headings
        if (/^###\s/.test(line)) {
            closeList();
            html += `<h3>${line.substring(4)}</h3>`;
            return;
        }

        if (/^##\s/.test(line)) {
            closeList();
            html += `<h2>${line.substring(3)}</h2>`;
            return;
        }

        if (/^#\s/.test(line)) {
            closeList();
            html += `<h2>${line.substring(2)}</h2>`;
            return;
        }

        // Bullet lists
        if (/^[-*]\s/.test(line)) {

            if (listType !== "ul") {
                closeList();
                html += "<ul>";
                listType = "ul";
            }

            html += `<li>${line.substring(2)}</li>`;
            return;
        }

        // Numbered lists
        if (/^\d+\.\s/.test(line)) {

            if (listType !== "ol") {
                closeList();
                html += "<ol>";
                listType = "ol";
            }

            html += `<li>${line.replace(/^\d+\.\s/, "")}</li>`;
            return;
        }

        closeList();

        // Inline formatting
        line = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        line = line.replace(/\*(.*?)\*/g, "<em>$1</em>");
        line = line.replace(/`(.*?)`/g, "<code>$1</code>");

        html += `<p>${line}</p>`;

    });

    closeList();

    return html;
}


/* 5. DISPLAY MESSAGE */

function displayMessage(message, sender) {

    const messageRow = document.createElement("div");

    messageRow.className = `message-row ${sender}`;

    const messageBubble = document.createElement("div");

    messageBubble.className = "message-bubble";

    const senderName = document.createElement("div");

    senderName.className = "sender-name";

    senderName.textContent =
        sender === "user" ? "YOU" : "SOLDIER AI";

    const messageText = document.createElement("div");

    messageText.className = "message-text";

    if (sender === "user") {
        messageText.textContent = message;
    } else {
        messageText.innerHTML = formatMarkdown(message);
    }

    messageBubble.appendChild(senderName);
    messageBubble.appendChild(messageText);

    messageRow.appendChild(messageBubble);

    messagesContainer.appendChild(messageRow);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}


/* 6. LOADING INDICATOR */

function showLoading() {

    const loading = document.createElement("div");

    loading.className = "message-row ai";
    loading.id = "loadingMessage";

    loading.innerHTML = `
        <div class="message-bubble">

            <div class="sender-name">
                SOLDIER AI
            </div>

            <div class="typing-indicator">

                <span></span>
                <span></span>
                <span></span>

                <small>Processing command...</small>

            </div>

        </div>
    `;

    messagesContainer.appendChild(loading);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
}


function removeLoading() {

    document.getElementById("loadingMessage")?.remove();

}


/* 7. SEND MESSAGE TO BACKEND */

async function sendMessage() {

    const message = userInput.value.trim();

    if (!message) return;

    // Display user message
    displayMessage(message, "user");

    // Hide welcome screen
    welcomeScreen.style.display = "none";

    // Clear input
    userInput.value = "";

    // Disable controls
    sendBtn.disabled = true;
    userInput.disabled = true;

    showLoading();

    try {

        // Send request to Node.js backend
        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: message,

                history: chatHistory

            })

        });

        // Read backend response
        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Backend request failed."
            );

        }

        if (!data.reply) {

            throw new Error(
                "No response received from SOLDIER AI."
            );

        }

        // Save conversation history
        chatHistory.push({
            role: "user",
            parts: [{ text: message }]
        });

        chatHistory.push({
            role: "model",
            parts: [{ text: data.reply }]
        });

        // Keep recent conversation
        if (chatHistory.length > 12) {
            chatHistory = chatHistory.slice(-12);
        }

        removeLoading();

        // Display AI message on LEFT
        displayMessage(data.reply, "ai");

    }

    catch (error) {

        removeLoading();

        console.error("SOLDIER AI ERROR:", error);

        displayMessage(
            "MISSION ERROR: " + error.message,
            "ai"
        );

    }

    finally {

        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();

    }

}


/* 8. SEND BUTTON */

sendBtn.addEventListener("click", sendMessage);


/* 9. ENTER KEY */

userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


/* 10. SUGGESTED QUESTIONS */

const suggestionCards =
    document.querySelectorAll(".suggestion-card");

suggestionCards.forEach(card => {

    card.addEventListener("click", function() {

        const question =
            this.textContent.replace(/^\s*\d+\s*/, "").trim();

        userInput.value = question;

        sendMessage();

    });

});


/* 11. NEW CHAT */

newChatBtn.addEventListener("click", function() {

    chatHistory = [];

    messagesContainer.innerHTML = "";

    welcomeScreen.style.display = "block";

    userInput.value = "";

    userInput.disabled = false;

    sendBtn.disabled = false;

    userInput.focus();

});


/* 12. INITIALIZATION */

console.log("SOLDIER AI SYSTEM INITIALIZED");

console.log("SECURE BACKEND CONNECTION CONFIGURED");
