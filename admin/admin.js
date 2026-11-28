
const STORAGE_KEY = "portfolioAdminSections";
const HERO_IMAGE_KEY = "portfolioHeroImage";

const defaultSections = [
  {
    id: "about",
    title: "About Me",
    slug: "about",
    type: "text",
    content: "Write a short introduction about yourself here.",
    order: 1,
    visible: true
  },
  {
    id: "projects",
    title: "Projects",
    slug: "projects",
    type: "projects",
    content: "Showcase your best projects.",
    order: 2,
    visible: true
  },
  {
    id: "skills",
    title: "Skills",
    slug: "skills",
    type: "skills",
    content: "Add your technical and professional skills.",
    order: 3,
    visible: true
  },
  {
    id: "education",
    title: "Education",
    slug: "education",
    type: "text",
    content: "Add your education details.",
    order: 4,
    visible: true
  },
  {
    id: "certificates",
    title: "Certificates",
    slug: "certificates",
    type: "certificates",
    content: "Display your certificates.",
    order: 5,
    visible: true
  },
  {
    id: "contact",
    title: "Contact",
    slug: "contact",
    type: "text",
    content: "Add your contact information.",
    order: 6,
    visible: true
  }
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let sections = loadSections();
// Restore the Certificates section if it was deleted.
const certificatesSection = defaultSections.find(
    section => section.id === "certificates"
);

if (
    certificatesSection &&
    !sections.some(section => section.id === "certificates")
) {
    sections.push({ ...certificatesSection });

    // Keep section order consistent.
    sections.sort((a, b) => Number(a.order) - Number(b.order));

    saveSections();
}
let editingId = null;

function loadSections() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [...defaultSections];
  } catch {
    return [...defaultSections];
  }
}

function saveSections() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sections));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}


function moveSection(sectionId, direction) {
  // Sort sections into their current order.
  const sorted = [...sections].sort(
    (a, b) => Number(a.order) - Number(b.order)
  );

  const currentIndex = sorted.findIndex(
    section => section.id === sectionId
  );

  if (currentIndex === -1) return;

  const targetIndex = currentIndex + direction;

  // Prevent moving above the first or below the last section.
  if (targetIndex < 0 || targetIndex >= sorted.length) {
    return;
  }

  // Move the selected section to its new position.
  [sorted[currentIndex], sorted[targetIndex]] =
    [sorted[targetIndex], sorted[currentIndex]];

  // Give every section a unique, consecutive order number.
  sorted.forEach((section, index) => {
    section.order = index + 1;
  });

  // Save the reordered sections.
  sections = sorted;
  saveSections();
  renderSections();

  showToast("Section order updated.");
}




function renderSections() {
  const container = $("#allSectionsList");
  const overview = $("#overviewSectionList");

  const sorted = [...sections].sort((a, b) => a.order - b.order);

  // Render Manage Sections
  if (container) {
    if (!sorted.length) {
      container.innerHTML =
        "<p>No sections yet. Add your first section.</p>";
    } else {
      container.innerHTML = sorted.map(section => `
        <div class="section-row">
          <div class="section-row-info">
            <strong>${escapeHTML(section.title)}</strong>
            <span>/${escapeHTML(section.slug)}</span>
            <small>${section.visible ? "Visible" : "Hidden"}</small>
          </div>

          <div class="section-row-actions">
            <button type="button"
              class="btn btn-secondary"
              data-move-up="${escapeHTML(section.id)}"
              title="Move section up">↑</button>

            <button type="button"
              class="btn btn-secondary"
              data-move-down="${escapeHTML(section.id)}"
              title="Move section down">↓</button>

            <button type="button"
              class="btn btn-secondary"
              data-edit="${escapeHTML(section.id)}">Edit</button>

            <button type="button"
              class="btn btn-secondary"
              data-toggle="${escapeHTML(section.id)}">
              ${section.visible ? "Hide" : "Show"}
            </button>

            <button type="button"
              class="btn btn-danger"
              data-delete="${escapeHTML(section.id)}">Delete</button>
          </div>
        </div>
      `).join("");
    }
  }

  // Render Overview dynamically from the same section data
  if (overview) {
    if (!sorted.length) {
      overview.innerHTML = "<p>No sections created yet.</p>";
    } else {
      overview.innerHTML = sorted.map(section => `
        <article class="section-row">
          <div class="section-symbol">▤</div>

          <div class="section-details">
            <h3>${escapeHTML(section.title)}</h3>
            <p>/${escapeHTML(section.slug)}</p>
          </div>

          <span class="visibility ${section.visible ? "visible" : ""}">
            ● ${section.visible ? "Visible" : "Hidden"}
          </span>

          <button type="button"
            class="edit-btn"
            data-edit="${escapeHTML(section.id)}">
            Edit
          </button>

          <button type="button"
            class="secondary-btn"
            data-toggle="${escapeHTML(section.id)}">
            ${section.visible ? "Hide" : "Show"}
          </button>
        </article>
      `).join("");
    }
  }

  updateStats();
}


function updateStats() {
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  setText("totalSections", sections.length);
  setText("visibleSections", sections.filter(s => s.visible).length);

  // These counters will be connected to real content later.
  setText("totalProjects", "—");
  setText("totalSkills", "—");
}

function openSectionEditor(id) {
  console.log("Editing section ID:", id);
  console.log("Available sections:", sections);

  const section = sections.find(item => item.id === id);

  console.log("Selected section:", section);

  if (!section) {
    console.error("Section not found:", id);
    return;
  }

  editingId = id;

  if ($("#editingId")) $("#editingId").value = section.id;
  if ($("#sectionTitle")) $("#sectionTitle").value = section.title;
  if ($("#sectionSlug")) $("#sectionSlug").value = section.slug;
  if ($("#sectionType")) $("#sectionType").value = section.type;
  if ($("#sectionContent")) $("#sectionContent").value = section.content;
  if ($("#sectionImage")) {
    $("#sectionImage").value = section.image || "";
    updateImagePreview();
  }
  console.log("Title field after loading:", $("#sectionTitle")?.value);
  console.log("Content field after loading:", $("#sectionContent")?.value);
  if ($("#sectionOrder")) $("#sectionOrder").value = section.order;
  if ($("#sectionVisible")) $("#sectionVisible").checked = section.visible;

  updatePreview();

  const editor = $("#sectionForm");
  if (editor) editor.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updatePreview() {
  const title = $("#sectionTitle")?.value || "Section title";
  const content = $("#sectionContent")?.value || "Your content preview appears here.";

  if ($("#previewTitle")) $("#previewTitle").textContent = title;
  if ($("#previewContent")) $("#previewContent").textContent = content;
}
function updateImagePreview() {
    const input = $("#sectionImage");
    const container = $("#sectionImagePreviewContainer");
    const image = $("#sectionImagePreview");

    if (!input || !container || !image) return;

    const url = input.value.trim();

    if (
        url &&
        /^https?:\/\/\S+$/i.test(url)
    ) {
        image.src = url;
        image.onerror = () => {
            container.hidden = true;
        };
        image.onload = () => {
            container.hidden = false;
        };
    } else {
        image.removeAttribute("src");
        container.hidden = true;
    }
}

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resetSectionForm() {
  editingId = null;
  $("#sectionForm")?.reset();
  if ($("#editingId")) $("#editingId").value = "";
  updatePreview();
}

function saveEditedSection(event) {
  event.preventDefault();

  const title = $("#sectionTitle")?.value.trim();
  if (!title) {
    showToast("Please enter a section title.");
    return;
  }

  const slug = createSlug($("#sectionSlug")?.value || title);
  const duplicate = sections.some(s =>
    s.slug === slug && s.id !== editingId
  );

  if (duplicate) {
    showToast("That section URL already exists.");
    return;
  }

  const data = {
    id: editingId || `section-${Date.now()}`,
    title,
    slug,
    type: $("#sectionType")?.value || "text",
    content: $("#sectionContent")?.value || "",
    image: $("#sectionImage")?.value.trim() || "",
    order: Number($("#sectionOrder")?.value) || sections.length + 1,
    visible: $("#sectionVisible")?.checked ?? true
  };

  if (editingId) {
    sections = sections.map(s => s.id === editingId ? data : s);
  } else {
    sections.push(data);
  }

  saveSections();
  renderSections();
  resetSectionForm();
  showToast("Section saved in this browser.");
}

function openAddModal() {
  const modal = $("#sectionModal");
  if (modal) modal.classList.add("open");
}

function closeAddModal() {
  const modal = $("#sectionModal");
  if (modal) modal.classList.remove("open");
  $("#addSectionForm")?.reset();
}

function addSection(event) {
  event.preventDefault();

  const title = $("#newSectionTitle")?.value.trim();
  const content = $("#newSectionContent")?.value.trim() || "";

  if (!title) {
    showToast("Please enter a section name.");
    return;
  }

  const slug = createSlug(title);

  if (sections.some(s => s.slug === slug)) {
    showToast("A section with that URL already exists.");
    return;
  }

  sections.push({
    id: `section-${Date.now()}`,
    title,
    slug,
    type: "text",
    content,
    order: Math.max(
      0,
      ...sections.map(section => Number(section.order) || 0)
    ) + 1,
    visible: true
  });

  saveSections();
  renderSections();
  closeAddModal();
  showToast("New section added.");
}

function deleteSection(id) {
  const section = sections.find(s => s.id === id);
  if (!section) return;

  if (!confirm(`Delete "${section.title}"?`)) return;

  sections = sections.filter(s => s.id !== id);
  saveSections();
  renderSections();

  if (editingId === id) resetSectionForm();

  showToast("Section deleted.");
}

function toggleSection(id) {
  sections = sections.map(s =>
    s.id === id ? { ...s, visible: !s.visible } : s
  );

  saveSections();
  renderSections();
  showToast("Section visibility updated.");
}

// Sidebar navigation

function showPage(pageName) {
  $$(".page").forEach(page => {
    page.classList.remove("active");
  });

  const target = document.getElementById(`${pageName}Page`);

  if (target) {
    target.classList.add("active");
  }

  $$("[data-page]").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === pageName
    );
  });

const titles = {
    overview: "Dashboard Overview",
    sections: "Manage Sections",
    editor: "Edit Section",
    projects: "Project Manager",
    skills: "Skills Manager",
    skillsManager: "Manage Skills",
    education: "Education Manager",
    certificates: "Certificates Manager",
    research: "Thesis & Research",
    settings: "Portfolio Appearance"
};

  const pageTitle = $("#pageTitle");
  const breadcrumbPage = $("#breadcrumbPage");

  if (pageTitle) {
    pageTitle.textContent =
      titles[pageName] || "Portfolio Dashboard";
  }

  if (breadcrumbPage) {
    breadcrumbPage.textContent =
      titles[pageName] || "Dashboard";
  }

  if (pageName === "sections") {
    renderSections();
  }
}


function setupNavigation() {
  $$("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      showPage(link.dataset.page);
    });
  });
}


function setupSidebarToggle() {
    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.querySelector(".sidebar");

    if (!menuToggle || !sidebar) {
        console.warn("Menu button or sidebar not found.");
        return;
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = sidebar.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close the sidebar after choosing a page on small screens.
    sidebar.querySelectorAll("[data-page]").forEach(link => {
        link.addEventListener("click", () => {
            if (window.innerWidth <= 900) {
                sidebar.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    });
}


// Theme toggle
function setupTheme() {
  const savedTheme = localStorage.getItem("portfolioAdminTheme");
  if (savedTheme === "light") document.body.classList.add("light-theme");

  $("#themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    localStorage.setItem(
      "portfolioAdminTheme",
      document.body.classList.contains("light-theme") ? "light" : "dark"
    );
  });
}

// Hero image settings
function setupHeroImageSettings() {
  const savedImage = localStorage.getItem(HERO_IMAGE_KEY) || "";

  if ($("#heroImageUrl")) $("#heroImageUrl").value = savedImage;

  updateHeroPreview(savedImage);

  $("#heroImageUrl")?.addEventListener("input", event => {
    updateHeroPreview(event.target.value.trim());
  });

  $("#heroImageForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const url = $("#heroImageUrl")?.value.trim() || "";

    if (url && !/^https?:\/\/\S+$/i.test(url)) {
      showToast("Please enter a valid http or https image URL.");
      return;
    }

    localStorage.setItem(HERO_IMAGE_KEY, url);
    updateHeroPreview(url);
    showToast("Hero image setting saved in this browser.");
  });
}

function updateHeroPreview(url) {
  const preview = $("#heroImagePreview");
  if (!preview) return;

  if (!url) {
    preview.innerHTML = "<p>No hero image selected yet.</p>";
    return;
  }

  preview.innerHTML = "";

  const image = document.createElement("img");
  image.src = url;
  image.alt = "Hero image preview";
  image.style.maxWidth = "100%";
  image.style.maxHeight = "260px";
  image.style.objectFit = "contain";

  image.onerror = () => {
    preview.textContent = "Could not load this image. Check the URL.";
  };

  preview.appendChild(image);
}

// Connect the controls already present in admin/index.html

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupTheme();
  setupSidebarToggle();

  

  $("#sectionForm")?.addEventListener("submit", saveEditedSection);
  $("#sectionTitle")?.addEventListener("input", updatePreview);
  $("#sectionContent")?.addEventListener("input", updatePreview);
  $("#sectionImage")?.addEventListener("input", updateImagePreview);
  $("#sectionSlug")?.addEventListener("input", event => {
    event.target.value = createSlug(event.target.value);
  });

  $("#addSectionBtn")?.addEventListener("click", openAddModal);
  $("#quickAddBtn")?.addEventListener("click", openAddModal);
  $("#closeModalBtn")?.addEventListener("click", closeAddModal);
  $("#dismissModalBtn")?.addEventListener("click", closeAddModal);
  $("#addSectionForm")?.addEventListener("submit", addSection);

  
function handleSectionListClick(event) {
  const list = event.currentTarget;
  const editButton = event.target.closest("[data-edit]");
  const toggleButton = event.target.closest("[data-toggle]");
  const deleteButton = event.target.closest("[data-delete]");
  const moveUpButton = event.target.closest("[data-move-up]");
  const moveDownButton = event.target.closest("[data-move-down]");


  // Edit a section
  if (editButton) {
    const sectionId = editButton.dataset.edit;

    const section = sections.find(
      item => item.id === sectionId
    );

    // Open the appropriate manager for specialized sections.
    if (list.id === "overviewSectionList" && section) {
      const pageMap = {
        projects: "projects",
        skills: "skillsManager",
        education: "education",
        certificates: "certificates",
        "thesis-and-research": "research"
      };

      const managerPage = pageMap[section.slug];

      if (managerPage) {
        showPage(managerPage);
        return;
      }
    }

    // All other sections use the standard editor.
    showPage("editor");
    openSectionEditor(sectionId);
    return;
  }


  // Show or hide a section
  if (toggleButton) {
    toggleSection(toggleButton.dataset.toggle);
    return;
  }

  // Delete a section
  if (deleteButton) {
    deleteSection(deleteButton.dataset.delete);
    return;
  }

  // Move a section
  if (moveUpButton) {
    moveSection(moveUpButton.dataset.moveUp, -1);
    return;
  }

  if (moveDownButton) {
    moveSection(moveDownButton.dataset.moveDown, 1);
  }
}

document.getElementById("overviewSectionList")
  ?.addEventListener("click", handleSectionListClick);

document.getElementById("allSectionsList")
  ?.addEventListener("click", handleSectionListClick);

  setupHeroImageSettings();
  renderSections();
  updatePreview();

  // Optional: set this link in your HTML to open the main portfolio.
  const portfolioLink = $("#viewPortfolioLink");
  if (portfolioLink) portfolioLink.href = "../index.html";
});

(() => {
    const form = document.getElementById("portfolioColorsForm");
    if (!form) return;

    const background = document.getElementById("portfolioBackground");
    const textColor = document.getElementById("portfolioText");
    const accent = document.getElementById("portfolioAccent");
    const message = document.getElementById("portfolioColorsMessage");
    const resetButton = document.getElementById("resetPortfolioColors");

    const defaults = {
        background: "#0b1120",
        text: "#f8fafc",
        accent: "#6366f1"
    };

    const key = "portfolioColors";

    function loadColors() {
        let colors = { ...defaults };

        try {
            colors = {
                ...colors,
                ...JSON.parse(localStorage.getItem(key) || "{}")
            };
        } catch {}

        background.value = colors.background;
        textColor.value = colors.text;
        accent.value = colors.accent;
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const colors = {
            background: background.value,
            text: textColor.value,
            accent: accent.value
        };

        localStorage.setItem(key, JSON.stringify(colors));
        message.textContent = "Portfolio colors saved!";
    });

    resetButton.addEventListener("click", () => {
        background.value = defaults.background;
        textColor.value = defaults.text;
        accent.value = defaults.accent;

        localStorage.setItem(key, JSON.stringify(defaults));
        message.textContent = "Default colors restored.";
    });

    loadColors();
})();

    //Dark and Light Mode Background Settings
(() => {
    const form = document.getElementById("themeBackgroundForm");

    if (!form) return;

    const darkInput = document.getElementById("darkModeBackground");
    const lightInput = document.getElementById("lightModeBackground");
    const resetButton = document.getElementById("resetThemeBackgrounds");
    const message = document.getElementById("themeBackgroundMessage");

    const storageKey = "portfolioThemeBackgrounds";

    const defaults = {
        dark: "#0b1120",
        light: "#ffffff"
    };

    function loadBackgrounds() {
        let colors = { ...defaults };

        try {
            colors = {
                ...colors,
                ...JSON.parse(localStorage.getItem(storageKey) || "{}")
            };
        } catch (error) {
            console.error("Could not load theme backgrounds:", error);
        }

        darkInput.value = colors.dark;
        lightInput.value = colors.light;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const colors = {
            dark: darkInput.value,
            light: lightInput.value
        };

        localStorage.setItem(storageKey, JSON.stringify(colors));
        message.textContent = "Theme backgrounds saved!";
    });

    resetButton.addEventListener("click", () => {
        darkInput.value = defaults.dark;
        lightInput.value = defaults.light;

        localStorage.setItem(storageKey, JSON.stringify(defaults));
        message.textContent = "Default theme backgrounds restored.";
    });

    loadBackgrounds();
})();

/* ================================
   MANAGE SKILL CATEGORIES
================================ */

const SKILLS_STORAGE_KEY = "portfolioSkillCategories";

function getSkillCategories() {
    try {
        return JSON.parse(
            localStorage.getItem(SKILLS_STORAGE_KEY) || "[]"
        );
    } catch (error) {
        console.error("Could not load skill categories:", error);
        return [];
    }
}

function saveSkillCategories(categories) {
    localStorage.setItem(
        SKILLS_STORAGE_KEY,
        JSON.stringify(categories)
    );
}


function renderSkillCategories() {
    const list = document.getElementById("skillCategoriesList");
    if (!list) return;

    const categories = getSkillCategories();

    if (categories.length === 0) {
        list.innerHTML = "<p>No skill categories yet. Add your first category above.</p>";
        return;
    }

    list.innerHTML = categories.map(category => `
        <div class="panel skill-edit-card" data-category-id="${escapeSkillHTML(category.id)}">
            <div class="form-group">
                <label>Category Name</label>
                <input
                    type="text"
                    data-field="name"
                    value="${escapeSkillHTML(category.name)}"
                    placeholder="Category name"
                >
            </div>

            <div class="form-group">
                <label>Category Icon</label>
                <input
                    type="text"
                    data-field="icon"
                    value="${escapeSkillHTML(category.icon || "💻")}"
                    placeholder="e.g. 🌐"
                >
            </div>

            <div class="form-group">
                <label>Skills (one per line)</label>
                <textarea
                    data-field="skills"
                    rows="4"
                    placeholder="CCNA&#10;MTCNA&#10;RHSCNA"
                >${escapeSkillHTML((Array.isArray(category.skills) ? category.skills : []).join("\n"))}</textarea>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button type="button" class="primary-btn" data-save-category="${escapeSkillHTML(category.id)}">
                    Save Changes
                </button>

                <button type="button" class="danger-btn" data-delete-skill-category="${escapeSkillHTML(category.id)}">
                    Delete Category
                </button>
            </div>
        </div>
    `).join("");
}

function escapeSkillHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

const skillCategoryForm = document.getElementById("skillCategoryForm");

skillCategoryForm?.addEventListener("submit", event => {
    event.preventDefault();

    const nameInput = document.getElementById("skillCategoryName");
    const iconInput = document.getElementById("skillCategoryIcon");
    const skillsInput = document.getElementById("categorySkills");

    const name = nameInput.value.trim();
    const icon = iconInput.value.trim() || "💻";
    const skills = skillsInput.value
        .split(",")
        .map(skill => skill.trim())
        .filter(Boolean);

    if (!name || skills.length === 0) {
        alert("Please enter a category name and at least one skill.");
        return;
    }

    const categories = getSkillCategories();

    categories.push({
        id: (window.crypto?.randomUUID?.() || `skill-${Date.now()}-${Math.random().toString(16).slice(2)}`),
        name,
        icon,
        skills
    });

    saveSkillCategories(categories);
    renderSkillCategories();
    skillCategoryForm.reset();

    iconInput.value = "💻";
    alert("Skill category added successfully!");
});


document.getElementById("skillCategoriesList")?.addEventListener("click", event => {
    const saveButton = event.target.closest("[data-save-category]");
    const deleteButton = event.target.closest("[data-delete-skill-category]");

    if (saveButton) {
        const categoryId = saveButton.dataset.saveCategory;
        const card = saveButton.closest("[data-category-id]");

        if (!card) return;

        const name = card.querySelector('[data-field="name"]').value.trim();
        const icon = card.querySelector('[data-field="icon"]').value.trim() || "💻";
        const skills = card.querySelector('[data-field="skills"]').value
            .split(/\n|,/)
            .map(skill => skill.trim())
            .filter(Boolean);

        if (!name) {
            alert("Please enter a category name.");
            return;
        }

        if (skills.length === 0) {
            alert("Please enter at least one skill.");
            return;
        }

        const categories = getSkillCategories();
        const category = categories.find(item => item.id === categoryId);

        if (!category) return;

        category.name = name;
        category.icon = icon;
        category.skills = skills;

        saveSkillCategories(categories);
        renderSkillCategories();
        alert("Category updated successfully!");
    }

    if (deleteButton) {
        const categoryId = deleteButton.dataset.deleteSkillCategory;

        if (!confirm("Delete this skill category?")) return;

        const updatedCategories = getSkillCategories().filter(
            category => category.id !== categoryId
        );

        saveSkillCategories(updatedCategories);
        renderSkillCategories();
    }
});
renderSkillCategories();

/* =====================================
   PROJECT MANAGER
===================================== */

const PROJECTS_STORAGE_KEY = "portfolioProjects";

function getProjects() {
    try {
        return JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY)) || [];
    } catch (error) {
        console.error("Could not load projects:", error);
        return [];
    }
}

function saveProjects(projects) {
    localStorage.setItem(
        PROJECTS_STORAGE_KEY,
        JSON.stringify(projects)
    );
}

function renderProjects() {
    const projectsList = document.getElementById("projectsList");
    if (!projectsList) return;

    const projects = getProjects();

    if (projects.length === 0) {
        projectsList.innerHTML = "<p>No projects added yet.</p>";
        return;
    }

    projectsList.innerHTML = projects.map(project => `
        <div class="panel" style="margin-top: 16px;">
            <h3>${escapeProjectHTML(project.title)}</h3>
            <p>${escapeProjectHTML(project.description)}</p>
            ${project.image ? `
                <p>Image: ${escapeProjectHTML(project.image)}</p>
            ` : ""}
            ${project.link ? `
                <p><a href="${escapeProjectHTML(project.link)}"
                    target="_blank" rel="noopener noreferrer">View Project</a></p>
            ` : ""}
            ${project.github ? `
                <p><a href="${escapeProjectHTML(project.github)}"
                    target="_blank" rel="noopener noreferrer">GitHub</a></p>
            ` : ""}
            <button type="button" class="primary-btn"
                data-edit-project="${escapeProjectHTML(project.id)}">
                Edit
            </button>
            <button type="button" class="secondary-btn"
                data-delete-project="${escapeProjectHTML(project.id)}">
                Delete
            </button>
        </div>
    `).join("");
}

function escapeProjectHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function resetProjectForm() {
    const form = document.getElementById("projectForm");
    const container = document.getElementById("projectFormContainer");

    if (form) form.reset();

    const idField = document.getElementById("projectId");
    if (idField) idField.value = "";

    if (container) container.hidden = true;
}

function setupProjectManager() {
    const addButton = document.getElementById("addProjectBtn");
    const cancelButton = document.getElementById("cancelProjectBtn");
    const form = document.getElementById("projectForm");
    const container = document.getElementById("projectFormContainer");
    const projectsList = document.getElementById("projectsList");

    if (!addButton || !cancelButton || !form || !container || !projectsList) {
        console.warn("Project Manager HTML elements were not found.");
        return;
    }

    addButton.addEventListener("click", () => {
        resetProjectForm();
        container.hidden = false;
        document.getElementById("projectTitle").focus();
    });

    cancelButton.addEventListener("click", resetProjectForm);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const id = document.getElementById("projectId").value;
        const title = document.getElementById("projectTitle").value.trim();
        const description = document.getElementById("projectDescription").value.trim();
        const image = document.getElementById("projectImage").value.trim();
        const link = document.getElementById("projectLink").value.trim();
        const github = document.getElementById("projectGithub").value.trim();

        if (!title || !description) {
            alert("Please enter a project title and description.");
            return;
        }

        const projects = getProjects();

        if (id) {
            const index = projects.findIndex(project => project.id === id);

            if (index !== -1) {
                projects[index] = {
                    ...projects[index],
                    title,
                    description,
                    image,
                    link,
                    github
                };
            }
        } else {
            projects.push({
                id: (crypto.randomUUID
                    ? crypto.randomUUID()
                    : String(Date.now()) + Math.random().toString(16).slice(2)),
                title,
                description,
                image,
                link,
                github
            });
        }

        try {
            saveProjects(projects);
            renderProjects();
            resetProjectForm();
            alert("Project saved successfully!");
        } catch (error) {
            console.error("Could not save project:", error);
            alert("Could not save the project. Please check your browser storage.");
        }
    });

    projectsList.addEventListener("click", event => {
        const editButton = event.target.closest("[data-edit-project]");
        const deleteButton = event.target.closest("[data-delete-project]");

        if (editButton) {
            const project = getProjects().find(
                item => item.id === editButton.dataset.editProject
            );

            if (!project) return;

            document.getElementById("projectId").value = project.id;
            document.getElementById("projectTitle").value = project.title;
            document.getElementById("projectDescription").value = project.description;
            document.getElementById("projectImage").value = project.image || "";
            document.getElementById("projectLink").value = project.link || "";
            document.getElementById("projectGithub").value = project.github || "";

            container.hidden = false;
            document.getElementById("projectTitle").focus();
        }

        if (deleteButton) {
            const id = deleteButton.dataset.deleteProject;

            if (!confirm("Are you sure you want to delete this project?")) {
                return;
            }

            saveProjects(getProjects().filter(project => project.id !== id));
            renderProjects();
        }
    });

    renderProjects();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupProjectManager);
} else {
    setupProjectManager();
}

/* =====================================
   EDUCATION MANAGER
   Separate from Skills and Projects
===================================== */

(() => {
    const EDUCATION_KEY = "portfolioEducation";

    function getEducationEntries() {
        try {
            const entries = JSON.parse(
                localStorage.getItem(EDUCATION_KEY) || "[]"
            );
            return Array.isArray(entries) ? entries : [];
        } catch {
            return [];
        }
    }

    function saveEducationEntries(entries) {
        localStorage.setItem(EDUCATION_KEY, JSON.stringify(entries));
    }

    function escapeEducationHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function setupEducationManager() {
        const page = document.getElementById("educationPage");
        if (!page || page.dataset.educationReady === "true") return;

        page.dataset.educationReady = "true";

        const addButton = document.getElementById("addEducationBtn");
        const formContainer = document.getElementById("educationFormContainer");
        const form = document.getElementById("educationForm");
        const formTitle = document.getElementById("educationFormTitle");
        const cancelButton = document.getElementById("cancelEducationBtn");
        const list = document.getElementById("educationList");

        const fields = {
            id: document.getElementById("educationId"),
            degree: document.getElementById("degreeName"),
            institute: document.getElementById("instituteName"),
            yearFrom: document.getElementById("educationYearFrom"),
            yearTo: document.getElementById("educationYearTo"),
            grade: document.getElementById("educationGrade"),
            description: document.getElementById("educationDescription"),
            logo: document.getElementById("educationLogo")
        };

        if (
            !addButton || !formContainer || !form ||
            !formTitle || !cancelButton || !list ||
            Object.values(fields).some(field => !field)
        ) {
            console.error("Education Manager: Some required HTML elements are missing.");
            return;
        }

        function resetEducationForm() {
            form.reset();
            fields.id.value = "";
            formTitle.textContent = "Add Education";
            formContainer.hidden = true;
        }

        function renderEducationList() {
            const entries = getEducationEntries();

            if (entries.length === 0) {
                list.innerHTML = "<p>No education entries added yet.</p>";
                return;
            }

            list.innerHTML = entries.map((entry, index) => `
                <div class="education-admin-item"
                     style="padding:18px 0;border-bottom:1px solid var(--border, #ccc);">
                    <h3>${escapeEducationHTML(entry.degree)}</h3>
                    <p>${escapeEducationHTML(entry.institute)}</p>
                    <p>
                        ${escapeEducationHTML(entry.yearFrom)}
                        – ${escapeEducationHTML(entry.yearTo)}
                    </p>
                    ${entry.grade ? `<p>CGPA / GPA: ${escapeEducationHTML(entry.grade)}</p>` : ""}
                    ${entry.description ? `<p>${escapeEducationHTML(entry.description)}</p>` : ""}
                    <div class="form-actions">
                        <button type="button" class="secondary-btn"
                            data-education-action="up" data-id="${escapeEducationHTML(entry.id)}"
                            ${index === 0 ? "disabled" : ""}>↑ Move Up</button>

                        <button type="button" class="secondary-btn"
                            data-education-action="down" data-id="${escapeEducationHTML(entry.id)}"
                            ${index === entries.length - 1 ? "disabled" : ""}>↓ Move Down</button>

                        <button type="button" class="primary-btn"
                            data-education-action="edit" data-id="${escapeEducationHTML(entry.id)}">
                            Edit
                        </button>

                        <button type="button" class="secondary-btn"
                            data-education-action="delete" data-id="${escapeEducationHTML(entry.id)}">
                            Delete
                        </button>
                    </div>
                </div>
            `).join("");
        }

        addButton.addEventListener("click", () => {
            resetEducationForm();
            formTitle.textContent = "Add Education";
            formContainer.hidden = false;
            formContainer.scrollIntoView({ behavior: "smooth", block: "start" });
            fields.degree.focus();
        });

        cancelButton.addEventListener("click", resetEducationForm);

        form.addEventListener("submit", event => {
            event.preventDefault();

            const entries = getEducationEntries();
            const id = fields.id.value;

            const education = {
                id: id || (
                    typeof crypto !== "undefined" && crypto.randomUUID
                        ? crypto.randomUUID()
                        : `education-${Date.now()}`
                ),
                degree: fields.degree.value.trim(),
                institute: fields.institute.value.trim(),
                yearFrom: fields.yearFrom.value.trim(),
                yearTo: fields.yearTo.value.trim(),
                grade: fields.grade.value.trim(),
                description: fields.description.value.trim(),
                logo: fields.logo.value.trim()
            };

            if (!education.degree || !education.institute ||
                !education.yearFrom || !education.yearTo) {
                alert("Please complete all required education fields.");
                return;
            }

            const existingIndex = entries.findIndex(item => item.id === id);

            if (existingIndex >= 0) {
                entries[existingIndex] = education;
            } else {
                entries.push(education);
            }

            saveEducationEntries(entries);
            renderEducationList();
            resetEducationForm();
        });

        list.addEventListener("click", event => {
            const button = event.target.closest("button[data-education-action]");
            if (!button) return;

            const action = button.dataset.educationAction;
            const id = button.dataset.id;
            const entries = getEducationEntries();
            const index = entries.findIndex(item => item.id === id);

            if (index < 0) return;

            if (action === "edit") {
                const entry = entries[index];

                fields.id.value = entry.id;
                fields.degree.value = entry.degree || "";
                fields.institute.value = entry.institute || "";
                fields.yearFrom.value = entry.yearFrom || "";
                fields.yearTo.value = entry.yearTo || "";
                fields.grade.value = entry.grade || "";
                fields.description.value = entry.description || "";
                fields.logo.value = entry.logo || "";

                formTitle.textContent = "Edit Education";
                formContainer.hidden = false;
                formContainer.scrollIntoView({ behavior: "smooth", block: "start" });
                fields.degree.focus();
                return;
            }

            if (action === "delete") {
                if (!confirm("Are you sure you want to delete this education entry?")) {
                    return;
                }

                entries.splice(index, 1);
            } else if (action === "up" && index > 0) {
                [entries[index - 1], entries[index]] =
                    [entries[index], entries[index - 1]];
            } else if (action === "down" && index < entries.length - 1) {
                [entries[index + 1], entries[index]] =
                    [entries[index], entries[index + 1]];
            } else {
                return;
            }

            saveEducationEntries(entries);
            renderEducationList();
        });

        renderEducationList();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupEducationManager);
    } else {
        setupEducationManager();
    }
})();

(() => {
    const STORAGE_KEY = "portfolioResearchEntries";
    let editingResearchId = null;

    function getResearchEntries() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.error("Could not load research entries:", error);
            return [];
        }
    }

    function saveResearchEntries(entries) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    function escapeResearchHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

    function renderResearchEntries() {
        const list = document.getElementById("researchEntriesList");
        if (!list) return;

        const entries = getResearchEntries();

        if (entries.length === 0) {
            list.innerHTML = "<p>No research entries yet. Add your first entry above.</p>";
            return;
        }

        list.innerHTML = entries.map(entry => `
            <div class="section-item">
                <div class="section-item-info">
                    <h3>${escapeResearchHTML(entry.title)}</h3>
                    <p>
                        ${escapeResearchHTML(entry.type)}
                        ${entry.year ? " · " + escapeResearchHTML(entry.year) : ""}
                    </p>
                    <p>${escapeResearchHTML(entry.institution || "")}</p>
                    <p>${escapeResearchHTML(entry.abstract)}</p>
                </div>
                <div class="section-item-actions">
                    <button type="button" class="secondary-btn"
                        data-research-edit="${escapeResearchHTML(entry.id)}">Edit</button>
                    <button type="button" class="danger-btn"
                        data-research-delete="${escapeResearchHTML(entry.id)}">Delete</button>
                </div>
            </div>
        `).join("");
    }

    function resetResearchForm() {
        const form = document.getElementById("researchForm");
        if (form) form.reset();

        editingResearchId = null;

        const submitButton = document.querySelector("#researchForm button[type='submit']");
        if (submitButton) submitButton.textContent = "+ Save Research";
    }

    function setupResearchManager() {
        const form = document.getElementById("researchForm");
        const list = document.getElementById("researchEntriesList");

        if (!form || !list || form.dataset.researchReady === "true") return;
        form.dataset.researchReady = "true";

        renderResearchEntries();

        form.addEventListener("submit", event => {
            event.preventDefault();

            const title = document.getElementById("researchTitle").value.trim();
            const abstract = document.getElementById("researchAbstract").value.trim();

            if (!title || !abstract) {
                alert("Please enter a research title and description.");
                return;
            }

            const entries = getResearchEntries();

            const entry = {
                id: editingResearchId || (
                    window.crypto?.randomUUID
                        ? window.crypto.randomUUID()
                        : String(Date.now())
                ),
                title,
                type: document.getElementById("researchType").value,
                year: document.getElementById("researchYear").value,
                institution: document.getElementById("researchInstitution").value.trim(),
                supervisor: document.getElementById("researchSupervisor").value.trim(),
                abstract,
                keywords: document.getElementById("researchKeywords").value.trim(),
                paperUrl: document.getElementById("researchPaperUrl").value.trim(),
                projectUrl: document.getElementById("researchProjectUrl").value.trim(),
                imageUrl: document.getElementById("researchImageUrl").value.trim()
            };

            const existingIndex = entries.findIndex(item => item.id === entry.id);

            if (existingIndex >= 0) {
                entries[existingIndex] = entry;
            } else {
                entries.unshift(entry);
            }

            try {
                saveResearchEntries(entries);
                renderResearchEntries();
                resetResearchForm();
                alert("Research entry saved successfully!");
            } catch (error) {
                console.error("Could not save research entry:", error);
                alert("Could not save this entry. Your browser storage may be full.");
            }
        });

        list.addEventListener("click", event => {
            const editButton = event.target.closest("[data-research-edit]");
            const deleteButton = event.target.closest("[data-research-delete]");

            if (editButton) {
                const entry = getResearchEntries().find(
                    item => item.id === editButton.dataset.researchEdit
                );
                if (!entry) return;

                editingResearchId = entry.id;

                document.getElementById("researchTitle").value = entry.title || "";
                document.getElementById("researchType").value = entry.type || "Thesis";
                document.getElementById("researchYear").value = entry.year || "";
                document.getElementById("researchInstitution").value = entry.institution || "";
                document.getElementById("researchSupervisor").value = entry.supervisor || "";
                document.getElementById("researchAbstract").value = entry.abstract || "";
                document.getElementById("researchKeywords").value = entry.keywords || "";
                document.getElementById("researchPaperUrl").value = entry.paperUrl || "";
                document.getElementById("researchProjectUrl").value = entry.projectUrl || "";
                document.getElementById("researchImageUrl").value = entry.imageUrl || "";

                const submitButton = form.querySelector("button[type='submit']");
                if (submitButton) submitButton.textContent = "Update Research";

                form.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            }

            if (deleteButton) {
                const id = deleteButton.dataset.researchDelete;
                if (!confirm("Delete this research entry?")) return;

                try {
                    saveResearchEntries(getResearchEntries().filter(item => item.id !== id));
                    if (editingResearchId === id) resetResearchForm();
                    renderResearchEntries();
                } catch (error) {
                    console.error("Could not delete research entry:", error);
                    alert("Could not delete this entry.");
                }
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupResearchManager);
    } else {
        setupResearchManager();
    }
})();


/* CONTACT SETTINGS */
(() => {
    const form = document.getElementById("contactSettingsForm");
    if (!form) return;

    const storageKey = "portfolioContactSettings";
    const message = document.getElementById("contactSettingsMessage");

    const fields = {
        email: document.getElementById("contactEmail"),
        facebook: document.getElementById("contactFacebook"),
        linkedin: document.getElementById("contactLinkedIn"),
        whatsapp: document.getElementById("contactWhatsApp"),
        location: document.getElementById("contactLocation")
    };

    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
        Object.keys(fields).forEach(key => {
            fields[key].value = saved[key] || "";
        });
    } catch (error) {
        console.error("Could not load contact settings:", error);
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const settings = {};
        Object.keys(fields).forEach(key => {
            settings[key] = fields[key].value.trim();
        });

        localStorage.setItem(storageKey, JSON.stringify(settings));
        message.textContent = "Contact settings saved!";
    });
})();