const chatBox = document.getElementById("chat-box");
const questionBox = document.getElementById("question");
const sendButton = document.getElementById("send-btn");
const clearButton = document.getElementById("clear-chat");

// Save Welcome Screen
const welcomeMessage = chatBox.innerHTML;

// Escape HTML
function escapeHTML(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

// Current Time
function getTime() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Auto Scroll
function scrollToBottom() {
    chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: "smooth"
    });
}

// Auto Resize Textarea
questionBox.addEventListener("input", () => {
    questionBox.style.height = "55px";
    questionBox.style.height = questionBox.scrollHeight + "px";
});

// Send Question
async function askQuestion() {

    const question = questionBox.value.trim();

    if (!question) {
        questionBox.focus();
        return;
    }

    sendButton.disabled = true;
    questionBox.disabled = true;

    // USER MESSAGE
    chatBox.innerHTML += `
        <div class="user-message">
            ${escapeHTML(question)}
            <div class="time">${getTime()}</div>
        </div>
    `;

    questionBox.value = "";
    questionBox.style.height = "55px";

    // LOADING
    chatBox.innerHTML += `
        <div class="bot-message typing" id="loading">

            <div class="bot-name">
                Admission Office
            </div>

            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>

        </div>
    `;

    scrollToBottom();

    try {

        const response = await fetch("/ask", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });

        if (!response.ok)
            throw new Error("Server Error");

        const data = await response.json();

        document.getElementById("loading")?.remove();

        chatBox.innerHTML += `
            <div class="bot-message">

                <div class="bot-name">
                    Admission Office
                </div>

                <div class="bot-content">
                    ${escapeHTML(data.answer).replace(/\n/g,"<br>")}
                </div>

                <div class="time">
                    ${getTime()}
                </div>

            </div>
        `;

    }

    catch {

        document.getElementById("loading")?.remove();

        chatBox.innerHTML += `
            <div class="bot-message error-message">

                <div class="bot-name">
                    Admission Office
                </div>

                Unable to retrieve information at the moment.
                Please try again later.

                <div class="time">
                    ${getTime()}
                </div>

            </div>
        `;
    }

    scrollToBottom();

    sendButton.disabled = false;
    questionBox.disabled = false;
    questionBox.focus();

}

// Enter to Send
questionBox.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        askQuestion();

    }

});

// New Chat
clearButton.addEventListener("click", function() {

    if (confirm("Start a new conversation?")) {

        chatBox.innerHTML = welcomeMessage;

        questionBox.value = "";

        questionBox.style.height = "55px";

        questionBox.focus();

    }

});