const siteHeader = document.querySelector("#header");
new ResizeObserver(() => {
    document.documentElement.style.setProperty("--nav-height", siteHeader.offsetHeight + "px");
}).observe(siteHeader);

/* ========= tab switching ========= */
const tabLinks = document.querySelectorAll(".tab-links");
const tabContents = document.querySelectorAll(".tab-contents");

tabLinks.forEach(link => {
    link.addEventListener("click", () => {
        const tabName = link.getAttribute("data-tab");
        tabLinks.forEach(l => l.classList.remove("active-link"));
        tabContents.forEach(c => c.classList.remove("active-tab"));
        link.classList.add("active-link");
        document.getElementById(tabName).classList.add("active-tab");
    });
});

/* ========= contact form ========= */
const form = document.getElementById("contact-form");
const msg = document.getElementById("msg");

form.addEventListener("submit", function (e) {
    e.preventDefault();
    const formData = new FormData(form);
    const submitButton = form.querySelector("button");
    submitButton.innerText = "Sending...";
    submitButton.disabled = true;

    formData.append("access_key", "84c35d86-1208-43de-8041-fad6424fbdce");

    fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
    })
        .then(res => res.json())
        .then(result => {
            if (!result.success) throw new Error("Submission failed");
            msg.innerHTML = "Message sent successfully!";
            setTimeout(() => msg.innerHTML = "", 5000);
            form.reset();
            submitButton.innerText = "Send Message";
            submitButton.disabled = false;
        })
        .catch(() => {
            msg.innerHTML = "Message failed to send. Try again.";
            submitButton.innerText = "Send Message";
            submitButton.disabled = false;
        });
});

const resume = document.querySelector("#resume-modal");
document.querySelector("#resume-link").addEventListener("click", event => {
    if (typeof resume.showModal === "function") {
        event.preventDefault();
        resume.showModal();
    }
});

/* Theme preference */
const theme = document.querySelector("#theme");
try {
    const saved = localStorage.getItem("portfolio-theme");
    if ([...theme.options].some(option => option.value === saved)) theme.value = saved;
} catch { /* Storage may be disabled. */ }
document.documentElement.dataset.theme = theme.value;
theme.addEventListener("change", () => {
    document.documentElement.dataset.theme = theme.value;
    try {
        localStorage.setItem("portfolio-theme", theme.value);
    } catch { /* Keep the choice for this page. */ }
});

/* Project filters */
const filters = document.querySelectorAll(".filters button");
const projects = [...document.querySelectorAll(".work")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
filters.forEach(button => button.addEventListener("click", () => {
    const category = button.textContent;
    filters.forEach(item => item.setAttribute("aria-pressed", item === button));
    projects.forEach(project => {
        project.hidden = category !== "All" && project.dataset.category !== category;
        if (!project.hidden && !reducedMotion.matches) {
            project.animate([{opacity: 0, transform: "translateY(6px)"}, {opacity: 1, transform: "none"}], 220);
        }
    });
}));

/* Command palette */
const palette = document.querySelector("#palette");
const query = document.querySelector("#query");
const commands = [...document.querySelectorAll("#commands button")];
function searchCommands() {
    const term = query.value.trim().toLowerCase();
    commands.forEach(button => {
        button.hidden = !button.textContent.toLowerCase().includes(term);
    });
    document.querySelector("#empty").hidden = commands.some(button => !button.hidden);
}
function openCommands() {
    query.value = "";
    searchCommands();
    palette.showModal();
    query.focus();
}
document.querySelector("#launch").addEventListener("click", openCommands);
document.addEventListener("keydown", event => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (document.querySelector("dialog[open]") || event.target.matches("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    openCommands();
});
query.addEventListener("input", searchCommands);
palette.addEventListener("keydown", event => {
    const visible = commands.filter(button => !button.hidden);
    if (!visible.length) return;
    if (event.key === "Enter" && event.target === query) {
        event.preventDefault();
        visible[0].click();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const choices = [query, ...visible];
        const step = event.key === "ArrowDown" ? 1 : -1;
        choices[(choices.indexOf(event.target) + step + choices.length) % choices.length].focus();
    }
});
commands.forEach(button => button.addEventListener("click", () => {
    palette.close();
    const name = button.dataset.go;
    if (name === "resume") {
        document.querySelector("#resume-link").click();
        return;
    }
    let target = document.getElementById(name);
    const tab = document.querySelector('[data-tab="' + name + '"]');
    if (tab) {
        tab.click();
        target = tab;
    } else if (name === "surprise") {
        filters[0].click();
        target = projects[Math.floor(Math.random() * projects.length)];
    }
    if (!target.hasAttribute("tabindex") && !target.matches("a,button")) target.tabIndex = -1;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: tab || name === "surprise" ? "center" : "start"});
}));

/* Intro questions */
const question = document.querySelector("#question");
const prompts = question.querySelectorAll("span");
const perspective = document.querySelector("#perspective");
let promptIndex = 0;
let rotationTimer;

function scheduleRotation() {
    clearTimeout(rotationTimer);
    if (perspective.hidden && !reducedMotion.matches && !question.matches(":focus-visible")) {
        rotationTimer = setTimeout(nextQuestion, 4000);
    }
}

function showPerspective(open) {
    question.setAttribute("aria-expanded", String(open));
    perspective.hidden = !open;
    perspective.textContent = open ? prompts[promptIndex].dataset.answer : "";
    scheduleRotation();
}

function nextQuestion() {
    prompts[promptIndex].hidden = true;
    promptIndex = (promptIndex + 1) % prompts.length;
    prompts[promptIndex].hidden = false;
    showPerspective(false);
}

question.addEventListener("click", () => showPerspective(perspective.hidden));
question.addEventListener("focus", scheduleRotation);
question.addEventListener("blur", scheduleRotation);
document.querySelector("#next-question").addEventListener("click", nextQuestion);
reducedMotion.addEventListener("change", scheduleRotation);
scheduleRotation();
