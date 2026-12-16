const GITHUB_USERNAME = "OpenANR";
const GITHUB_REPO = "Full-Guide-Tutorial";
const FOLDER_PATH = "content";

const listElement = document.getElementById("tutorial-list");
const contentDisplay = document.getElementById("content-display");

/**
 * Membuat elemen list item (<li>) berisi tautan ke file Markdown.
 * @param {Object} fileObj - Objek metadata file dari GitHub Contents API.
 * @returns {HTMLLIElement} Elemen <li> siap sisip ke sidebar.
 */
function createMarkdownLinkItem(fileObj) {
  const listItem = document.createElement("li");
  const linkElement = document.createElement("a");

  linkElement.textContent = fileObj.name.replace(".md", "").replace(/-/g, " ");
  linkElement.href = "#";

  linkElement.onclick = (event) => {
    event.preventDefault();
    loadMarkdownContent(fileObj.download_url);
  };

  listItem.appendChild(linkElement);
  return listItem;
}

/**
 * Membuat elemen list item (<li>) untuk direktori kategori beserta sub-list rekursifnya.
 * @param {Object} dirObj - Objek metadata direktori dari GitHub Contents API.
 * @returns {HTMLLIElement} Elemen <li> kategori direktori.
 */
function createDirectoryItem(dirObj) {
  const listItem = document.createElement("li");
  const folderTitle = document.createElement("strong");

  folderTitle.style.display = "block";
  folderTitle.style.marginTop = "10px";
  folderTitle.style.color = "#555";
  folderTitle.textContent = dirObj.name.replace(/-/g, " ");

  const subList = document.createElement("ul");
  subList.style.paddingLeft = "15px";

  listItem.appendChild(folderTitle);
  listItem.appendChild(subList);

  loadTutorialList(dirObj.path, subList);
  return listItem;
}

/**
 * Mengambil daftar file dan folder tutorial secara rekursif dari GitHub API.
 * @param {string} [path=FOLDER_PATH] - Path folder di dalam repository GitHub.
 * @param {HTMLElement} [parentElement=listElement] - Elemen kontainer daftar HTML.
 * @returns {Promise<void>}
 */
async function loadTutorialList(
  path = FOLDER_PATH,
  parentElement = listElement,
) {
  const apiUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/contents/${path}`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(
        `Gagal mengambil data dari GitHub (Status: ${response.status})`,
      );
    }

    const files = await response.json();

    if (path === FOLDER_PATH) {
      parentElement.innerHTML = "";
    }

    files.forEach((file) => {
      if (file.type === "file" && file.name.endsWith(".md")) {
        parentElement.appendChild(createMarkdownLinkItem(file));
      } else if (file.type === "dir" && file.name !== "images") {
        parentElement.appendChild(createDirectoryItem(file));
      }
    });
  } catch (error) {
    if (path === FOLDER_PATH) {
      parentElement.innerHTML = `<li>Error: ${error.message}</li>`;
    }
  }
}

/**
 * Mengunduh konten mentah Markdown, mengubahnya ke HTML, dan menerapkan syntax highlighting.
 * @param {string} rawUrl - URL mentah (raw) file Markdown dari GitHub.
 * @returns {Promise<void>}
 */
async function loadMarkdownContent(rawUrl) {
  contentDisplay.innerHTML = "<i>Memuat konten...</i>";

  try {
    const response = await fetch(rawUrl);
    if (!response.ok) {
      throw new Error(`Gagal mengunduh file (Status: ${response.status})`);
    }

    const markdownText = await response.text();

    if (typeof window.marked !== "undefined") {
      contentDisplay.innerHTML = window.marked.parse(markdownText);
    } else {
      contentDisplay.textContent = markdownText;
    }

    if (typeof window.hljs !== "undefined") {
      window.hljs.highlightAll();
    }
  } catch (error) {
    console.error("Error saat memuat markdown:", error);
    contentDisplay.innerHTML = `<p>Gagal memuat tutorial: ${error.message}</p>`;
  }
}

loadTutorialList();
