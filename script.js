// ========================================
// PORTFOLIO THEME AND COLOR SETTINGS
// ========================================

const themeToggle = document.getElementById("theme-toggle");

const portfolioColorKey = "portfolioColors";
const themeBackgroundKey = "portfolioThemeBackgrounds";

const defaultPortfolioColors = {
    background: "#0b1120",
    text: "#f8fafc",
    accent: "#6366f1"
};

const defaultThemeBackgrounds = {
    dark: "#0b1120",
    light: "#ffffff"
};

function getSavedColors(key, defaults) {
    try {
        const saved = JSON.parse(localStorage.getItem(key) || "{}");

        return {
            ...defaults,
            ...saved
        };
    } catch (error) {
        console.error("Could not load saved colors:", error);
        return { ...defaults };
    }
}

// Apply all colors in ONE place
function applyPortfolioColors(isDark) {
    const root = document.documentElement;

    const portfolioColors = getSavedColors(
        portfolioColorKey,
        defaultPortfolioColors
    );

    const themeBackgrounds = getSavedColors(
        themeBackgroundKey,
        defaultThemeBackgrounds
    );

    const background = isDark
        ? themeBackgrounds.dark
        : themeBackgrounds.light;

    root.style.setProperty("--portfolio-bg", background);
    root.style.setProperty("--portfolio-text", portfolioColors.text);
    root.style.setProperty("--portfolio-accent", portfolioColors.accent);

    // Keep existing CSS variables connected
    root.style.setProperty("--background", background);
    root.style.setProperty("--text", portfolioColors.text);
    root.style.setProperty("--accent", portfolioColors.accent);
}

// Switch theme and apply its saved colors
function setTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }

    localStorage.setItem(
        "portfolio-theme",
        isDark ? "dark" : "light"
    );

    applyPortfolioColors(isDark);
}

// Load saved theme
const savedTheme = localStorage.getItem("portfolio-theme");
setTheme(savedTheme !== "light");

// Theme toggle button
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isDark = document.body.classList.contains("dark-mode");
        setTheme(!isDark);
    });
}

// ========================================
// CERTIFICATE TABS
// ========================================

const certificateTabs = document.querySelectorAll(".certificate-tab");
const certificateContents = document.querySelectorAll(
    ".certificate-content"
);

certificateTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        const category = tab.dataset.category;

        certificateTabs.forEach((item) => {
            item.classList.toggle("active", item === tab);
        });

        certificateContents.forEach((content) => {
            content.classList.toggle(
                "active",
                content.id === (category === "education" ? "education-content" : category)
            );
        });
    });
});

// ========================================
// SAVED HERO IMAGE
// ========================================

function loadSavedHeroImage() {
    const savedImage = localStorage.getItem("portfolioHeroImage");
    const heroImage = document.getElementById("heroImage");

    if (savedImage && heroImage) {
        heroImage.src = savedImage;
    }
}

loadSavedHeroImage();

// ========================================
// SCROLL REVEAL — RISE UP ANIMATION
// ========================================

const revealElements = document.querySelectorAll(
    ".hero-content, .simple-section, .certificates-heading, " +
    ".certificate-tab, .certificate-card, footer"
);

// Add the reveal class to selected elements
revealElements.forEach((element) => {
    element.classList.add("reveal");
});

// Animate elements as they enter the screen
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });
} else {
    // Fallback for older browsers
    revealElements.forEach((element) => {
        element.classList.add("visible");
    });
}

/* CONTACT BUTTONS — SOCIAL LOGOS */
(() => {
    const container = document.getElementById("contactButtons");
    if (!container) return;

    const storageKey = "portfolioContactSettings";

    const icons = {
        email: {
            label: "Email",
            icon: "https://cdn.simpleicons.org/gmail/EA4335"
        },
        facebook: {
            label: "Facebook",
            icon: "https://cdn.simpleicons.org/facebook/1877F2"
        },
        linkedin: {
            label: "LinkedIn",
            icon: "https://cdn.simpleicons.org/linkedin/0A66C2"
        },
        whatsapp: {
            label: "WhatsApp",
            icon: "https://cdn.simpleicons.org/whatsapp/25D366"
        }
    };

    function loadContactButtons() {
        let settings = {};

        try {
            settings = JSON.parse(
                localStorage.getItem(storageKey) || "{}"
            );
        } catch (error) {
            console.error("Could not load contact settings:", error);
        }

        container.replaceChildren();

        const items = [
            {
                key: "email",
                value: settings.email,
                                url: settings.email
                    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`
                    : ""
            },
            {
                key: "facebook",
                value: settings.facebook,
                url: settings.facebook
            },
            {
                key: "linkedin",
                value: settings.linkedin,
                url: settings.linkedin
            },
            {
                key: "whatsapp",
                value: settings.whatsapp,
                url: settings.whatsapp
                    ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`
                    : ""
            }
        ];

        items.forEach(item => {
            if (!item.value || !item.url) return;

            const link = document.createElement("a");
            link.className = "contact-button";
            link.href = item.url;
            link.title = icons[item.key].label;
            link.setAttribute("aria-label", icons[item.key].label);

            link.target = "_blank";
            link.rel = "noopener noreferrer";

            const image = document.createElement("img");
            image.src = icons[item.key].icon;
            image.alt = "";
            image.width = 28;
            image.height = 28;
            image.loading = "lazy";

            link.appendChild(image);
            container.appendChild(link);
        });
    }

    loadContactButtons();

    window.addEventListener("storage", event => {
        if (event.key === storageKey) loadContactButtons();
    });
})();

/* SYNC ADMIN SECTION ORDER WITH MAIN PORTFOLIO */

/* =====================================
   SYNC ADMIN SECTIONS WITH PORTFOLIO
===================================== */

(() => {
    const container = document.getElementById("managedSections");
    if (!container) return;

    const storageKey = "portfolioAdminSections";

    function loadSections() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(storageKey) || "[]"
            );

            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.error("Could not load admin sections:", error);
            return [];
        }
    }

    function syncSections() {
        const sections = loadSections().sort(
            (a, b) => Number(a.order) - Number(b.order)
        );

        sections.forEach(item => {
            if (!item.slug) return;

            let element = document.getElementById(item.slug);

            // Create a container for a new custom section.
            if (!element) {
                element = document.createElement("section");
                element.id = item.slug;
                element.className = "simple-section";
                container.appendChild(element);
            }

            // Only update sections inside managedSections.
            if (!container.contains(element)) return;

            element.hidden = item.visible === false;

            // Update the title and content of ordinary text sections.
            if (item.type === "text" || item.type === "custom" || item.type === "about" || !item.type) {
                                // Display an optional image for ordinary text sections.
                let sectionImage = element.querySelector(":scope > .managed-section-image");

                if (item.image) {
                    if (!sectionImage) {
                        sectionImage = document.createElement("img");
                        sectionImage.className = "managed-section-image";
                        sectionImage.alt = item.title || "Section image";
                        element.prepend(sectionImage);
                    }

                    if (sectionImage.src !== item.image) {
                        sectionImage.src = item.image;
                    }

                    sectionImage.hidden = false;
                } else if (sectionImage) {
                    sectionImage.remove();
                }
                let heading = element.querySelector(":scope > h2");

                if (!heading) {
                    heading = document.createElement("h2");
                    element.prepend(heading);
                }

                heading.textContent = item.title || "New Section";

                let paragraph = element.querySelector(":scope > p:not(.subtitle)");

                if (!paragraph) {
                    paragraph = document.createElement("p");
                    heading.after(paragraph);
                }

                paragraph.textContent = item.content || "";
            }
        });
    }

    syncSections();

    window.addEventListener("storage", event => {
        if (event.key === storageKey) {
            syncSections();
        }
    });
})();


/* =====================================
   RENDER SKILL CATEGORIES ON PORTFOLIO
===================================== */

(() => {
    const skillsGrid = document.getElementById("skillsGrid");
    if (!skillsGrid) return;

    const storageKey = "portfolioSkillCategories";

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function renderSkills() {
        let categories = [];

        try {
            categories = JSON.parse(localStorage.getItem(storageKey) || "[]");
        } catch (error) {
            console.error("Could not load skill categories:", error);
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            skillsGrid.innerHTML = `
                <p class="skills-empty">
                    No skills added yet. Add categories from your Admin Dashboard.
                </p>
            `;
            return;
        }

        skillsGrid.innerHTML = categories.map(category => `
            <article class="skill-category">
                <div class="skill-category-icon">
                    ${escapeHTML(category.icon || "💻")}
                </div>

                <h3>${escapeHTML(category.name)}</h3>

                <div class="skill-tags">
                    ${(Array.isArray(category.skills) ? category.skills : [])
                        .map(skill => `
                            <span class="skill-tag">${escapeHTML(skill)}</span>
                        `).join("")}
                </div>
            </article>
        `).join("");
    }

    renderSkills();

    window.addEventListener("storage", event => {
        if (event.key === storageKey) {
            renderSkills();
        }
    });
})();

/* =====================================
   DYNAMIC PORTFOLIO NAVIGATION
===================================== */
(() => {
    const navContainer = document.getElementById("dynamicNavLinks");
    if (!navContainer) return;

    const storageKey = "portfolioAdminSections";

    function renderNavigation() {
        let sections = [];

        try {
            sections = JSON.parse(
                localStorage.getItem(storageKey) || "[]"
            );
        } catch (error) {
            console.error("Could not load navigation sections:", error);
        }

        if (!Array.isArray(sections)) sections = [];

        navContainer.replaceChildren();

        sections
            .filter(section => section.visible !== false && section.slug)
            .sort((a, b) => Number(a.order) - Number(b.order))
            .forEach(section => {
                const link = document.createElement("a");
                link.href = `#${section.slug}`;
                link.textContent = section.title;
                navContainer.appendChild(link);
            });
    }

    renderNavigation();

    window.addEventListener("storage", event => {
        if (event.key === storageKey) {
            renderNavigation();
        }
    });
})();

/* =====================================
   PUBLIC PROJECTS DISPLAY
===================================== */

(function () {
    const PROJECTS_STORAGE_KEY = "portfolioProjects";

    function escapeProjectText(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function renderPublicProjects() {
        const grid = document.getElementById("publicProjectsGrid");
        if (!grid) return;

        let projects = [];

        try {
            projects = JSON.parse(
                localStorage.getItem(PROJECTS_STORAGE_KEY) || "[]"
            );

            if (!Array.isArray(projects)) projects = [];
        } catch (error) {
            console.error("Could not load portfolio projects:", error);
        }

        grid.replaceChildren();

        if (projects.length === 0) {
            const message = document.createElement("p");
            message.textContent = "Projects will be added here soon.";
            grid.appendChild(message);
            return;
        }

        projects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            if (project.image) {
                try {
                    const imageURL = new URL(project.image, window.location.href);

                    if (["http:", "https:"].includes(imageURL.protocol)) {
                        const image = document.createElement("img");
                        image.src = imageURL.href;
                        image.alt = project.title || "Project preview";
                        image.loading = "lazy";
                        card.appendChild(image);
                    }
                } catch (error) {
                    console.warn("Invalid project image URL:", error);
                }
            }

            const title = document.createElement("h3");
            title.textContent = project.title || "Untitled Project";
            card.appendChild(title);

            const description = document.createElement("p");
            description.textContent = project.description || "";
            card.appendChild(description);

            function addProjectLink(url, label) {
                if (!url) return;

                try {
                    const parsedURL = new URL(url);

                    if (!["http:", "https:"].includes(parsedURL.protocol)) {
                        return;
                    }

                    const link = document.createElement("a");
                    link.href = parsedURL.href;
                    link.textContent = label;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    card.appendChild(link);
                } catch (error) {
                    console.warn("Invalid project link:", error);
                }
            }

            addProjectLink(project.link, "View Project");
            addProjectLink(project.github, "GitHub");

            grid.appendChild(card);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderPublicProjects);
    } else {
        renderPublicProjects();
    }

    window.addEventListener("storage", event => {
        if (event.key === PROJECTS_STORAGE_KEY) {
            renderPublicProjects();
        }
    });
})();


/* =====================================
   PUBLIC EDUCATION GALLERY
   Reads entries saved by the admin panel
===================================== */

(() => {
    const EDUCATION_KEY = "portfolioEducation";

    function escapeEducationHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function safeEducationImageURL(value) {
        try {
            const url = new URL(value, window.location.href);

            if (url.protocol === "https:" || url.protocol === "http:") {
                return url.href;
            }
        } catch {
            // Ignore invalid image URLs.
        }

        return "";
    }

    function renderPublicEducation() {
        const grid = document.getElementById("publicEducationGrid");

        if (!grid) return;

        let entries = [];

        try {
            const saved = JSON.parse(
                localStorage.getItem(EDUCATION_KEY) || "[]"
            );

            if (Array.isArray(saved)) {
                entries = saved;
            }
        } catch (error) {
            console.error("Could not load education entries:", error);
        }

        if (entries.length === 0) {
            grid.innerHTML = "<p>No education entries have been added yet.</p>";
            return;
        }

        grid.innerHTML = entries.map((entry, index) => {
            const degree = escapeEducationHTML(entry.degree);
            const institute = escapeEducationHTML(entry.institute);
            const yearFrom = escapeEducationHTML(entry.yearFrom);
            const yearTo = escapeEducationHTML(entry.yearTo);
            const grade = escapeEducationHTML(entry.grade);
            const description = escapeEducationHTML(entry.description);
            const logoURL = safeEducationImageURL(entry.logo || "");

            const yearRange = [yearFrom, yearTo].filter(Boolean).join(" – ");

            const logoHTML = logoURL
                ? `<img
                       src="${escapeEducationHTML(logoURL)}"
                       alt="${institute} logo"
                       loading="lazy"
                       style="max-width:72px;max-height:72px;object-fit:contain;margin:0 auto 14px;"
                   >`
                : `<span class="preview-icon">🎓</span>`;

            return `
                <article class="certificate-card">
                    <div class="certificate-preview education-preview ${index % 2 ? "second" : ""}">
                        ${logoHTML}

                        <span class="preview-label">
                            ACADEMIC JOURNEY
                        </span>

                        <h4>${degree}</h4>

                        <span class="preview-line"></span>

                        <p>${institute}</p>

                        ${yearRange
                            ? `<p>${yearRange}</p>`
                            : ""}
                    </div>

                    <div class="certificate-info">
                        <div>
                            <h4>${degree}</h4>
                            <p>${institute}</p>
                            ${yearRange
                                ? `<p>${yearRange}</p>`
                                : ""}
                            ${grade
                                ? `<p>CGPA / GPA: ${grade}</p>`
                                : ""}
                            ${description
                                ? `<p>${description}</p>`
                                : ""}
                        </div>

                        <span class="certificate-number">
                            ${String(index + 1).padStart(2, "0")}
                        </span>
                    </div>
                </article>
            `;
        }).join("");
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            renderPublicEducation
        );
    } else {
        renderPublicEducation();
    }

    window.addEventListener("storage", event => {
        if (event.key === EDUCATION_KEY || event.key === null) {
            renderPublicEducation();
        }
    });
})();

/* FLOATING CONTACT BUTTONS */
(() => {
    const storageKey = "portfolioContactSettings";

    const items = [
        { key: "whatsapp", label: "WhatsApp", color: "#25D366", icon: "whatsapp" },
        { key: "facebook", label: "Facebook", color: "#1877F2", icon: "facebook" },
        { key: "linkedin", label: "LinkedIn", color: "#0A66C2", icon: "linkedin" },
        { key: "email", label: "Email", color: "#EA4335", icon: "gmail" }
    ];

    let settings = {};

    try {
        settings = JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch (error) {
        console.error("Could not load contact settings:", error);
    }

    const urls = {
        email: settings.email
            ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(settings.email)}`
            : "",
        facebook: settings.facebook || "",
        linkedin: settings.linkedin || "",
        whatsapp: settings.whatsapp
            ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`
            : ""
    };

    const box = document.createElement("div");
    box.className = "floating-contact";

    items.forEach(item => {
        if (!urls[item.key]) return;

        const link = document.createElement("a");
        link.href = urls[item.key];
        link.title = item.label;
        link.setAttribute("aria-label", item.label);
        link.style.background = item.color;

        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const image = document.createElement("img");
        image.src = `https://cdn.simpleicons.org/${item.icon}/ffffff`;
        image.alt = "";

        link.appendChild(image);
        box.appendChild(link);
    });

    if (box.children.length) document.body.appendChild(box);
})();

/* CONTACT SECTION: INFO CARD + MESSAGE FORM */
(() => {
    let settings = {};

    try {
        settings = JSON.parse(
            localStorage.getItem("portfolioContactSettings") || "{}"
        );
    } catch (error) {
        console.error("Could not load contact settings:", error);
    }

    function setInfo(id, text, href) {
        const item = document.getElementById(id);
        if (!item) return;

        if (!text) {
            item.hidden = true;
            return;
        }

        const value = item.querySelector(".contact-info-value");
        value.textContent = text;
        if (href) value.href = href;
        item.hidden = false;
    }

    const phone = (settings.whatsapp || "").replace(/\D/g, "");

    setInfo("infoEmail", settings.email, settings.email ? `mailto:${settings.email}` : "");
    setInfo("infoPhone", phone ? `+${phone}` : "", phone ? `tel:+${phone}` : "");
    setInfo("infoLocation", settings.location, "");

    const form = document.getElementById("contactForm");
    if (!form) return;

    const status = document.getElementById("contactFormStatus");
    const button = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async event => {
        event.preventDefault();

        button.disabled = true;
        button.textContent = "Sending...";
        status.textContent = "";
        status.className = "contact-form-status";

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify(Object.fromEntries(new FormData(form)))
            });

            const result = await response.json();

            if (response.ok && result.success) {
                form.reset();
                status.textContent = "Thanks! Your message has been sent.";
                status.classList.add("success");
            } else {
                throw new Error(result.message || "Failed");
            }
        } catch (error) {
            status.textContent =
                "Sorry, the message could not be sent. Please try again or email me directly.";
            status.classList.add("error");
        } finally {
            button.disabled = false;
            button.textContent = "Send Message";
        }
    });
})();

/* CERTIFICATES SECTION: EDUCATION / PROFESSIONAL */
(() => {
    const KEY = "portfolioEducation";

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

    function safeURL(value) {
        try {
            const url = new URL(value, window.location.href);
            if (url.protocol === "https:" || url.protocol === "http:") {
                return url.href;
            }
        } catch {
            // Ignore invalid URLs.
        }
        return "";
    }

    function initials(text) {
        return String(text || "")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 3)
            .map(word => word[0])
            .join("")
            .toUpperCase();
    }

    function cardHTML(entry) {
        const title = escapeHTML(entry.degree);
        const institute = escapeHTML(entry.institute);
        const years = [entry.yearFrom, entry.yearTo]
            .filter(Boolean)
            .map(escapeHTML)
            .join(" – ");
        const grade = entry.grade ? `CGPA ${escapeHTML(entry.grade)}` : "";
        const note = entry.description ? escapeHTML(entry.description) : "";
        const logoURL = safeURL(entry.logo || "");

        const logo = logoURL
            ? `<div class="cj-logo has-img">
                   <img src="${escapeHTML(logoURL)}" alt="${institute} logo" loading="lazy">
               </div>`
            : `<div class="cj-logo">${escapeHTML(initials(entry.institute))}</div>`;

        return `
            <article class="cj-card">
                ${logo}
                <h4>${title}</h4>
                <p class="cj-institute">${institute}</p>
                ${note ? `<p class="cj-note">${note}</p>` : ""}
                <div class="cj-footer">
                    <span>${years}</span>
                    <span>${grade}</span>
                </div>
            </article>
        `;
    }

    function render() {
        const educationBox = document.getElementById("cjEducation");
        const professionalBox = document.getElementById("cjProfessional");
        if (!educationBox || !professionalBox) return;

        let entries = [];

        try {
            const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
            if (Array.isArray(saved)) entries = saved;
        } catch (error) {
            console.error("Could not load entries:", error);
        }

        function fill(box, list, emptyText) {
            box.innerHTML = list.length
                ? list.map(cardHTML).join("")
                : `<p class="cj-empty">${emptyText}</p>`;
        }

        fill(
            educationBox,
            entries.filter(entry => entry.category !== "professional"),
            "No education entries have been added yet."
        );

        fill(
            professionalBox,
            entries.filter(entry => entry.category === "professional"),
            "No professional credentials have been added yet."
        );
    }

    render();

    const tabs = document.querySelectorAll(".cj-tab");
    const subtitle = document.getElementById("cjSub");
    const subtitles = {
        education: "Academic milestones",
        professional: "Skills and credentials"
    };

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const target = tab.dataset.cj;

            tabs.forEach(item => {
                item.classList.toggle("active", item === tab);
                item.setAttribute("aria-selected", String(item === tab));
            });

            document.getElementById("cjEducation").hidden = target !== "education";
            document.getElementById("cjProfessional").hidden = target !== "professional";

            if (subtitle) subtitle.textContent = subtitles[target];
        });
    });
})();