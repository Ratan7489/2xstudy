
const CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRoO3yIOrS5Pytc_KV4js-QBErQ_0RM0f4nla1gzAuLZw2ardCPXe225sUX4B3O6CNtJevDvaTM5fV6/pub?output=csv";

const FILTERS = ["board", "cls", "medium"];
const $ = (id) => document.getElementById(id);
let papers = [];

function addCard(text, id) {
  const li = document.createElement("li");
  li.className = "card paper";
  const title = document.createElement("span");
  title.textContent = text;
  li.append(title);

  if (id) {
    const a = document.createElement("a");
    a.className = "btn";
    a.href =
      "https://drive.google.com/uc?export=download&id=" +
      encodeURIComponent(id);
    a.rel = "noopener noreferrer";
    a.textContent = "Download";
    li.append(a);
  }
  $("result").append(li);
}

function fillSubjects() {
  const match = papers.filter((p) => FILTERS.every((k) => p[k] === $(k).value));
  const list = [...new Set(match.map((p) => p.subject))].sort();
  const ready = FILTERS.every((k) => $(k).value);

  const first = new Option(
    ready && !list.length ? "No subjects yet" : "Select subject",
    "",
    true,
    true,
  );
  first.disabled = true;
  $("subject").textContent = "";
  $("subject").add(first);
  list.forEach((name) => $("subject").add(new Option(name, name)));
  showPapers();
}

function showPapers() {
  $("result").textContent = "";
  const keys = [...FILTERS, "subject"];
  if (keys.some((k) => !$(k).value)) {
    addCard("Select board, class, medium and subject to see papers.");
    return;
  }
  papers
    .filter((p) => keys.every((k) => p[k] === $(k).value))
    .sort((a, b) => b.year - a.year)
    .forEach((p) => addCard(p.subject + " " + p.year, p.id));
}

async function loadPapers() {
  addCard("Loading papers...");
  try {
    const res = await fetch(CSV_URL);
    if (!res.ok) throw new Error("Load failed");
    const [head, ...rows] = (await res.text())
      .trim()
      .split(/\r?\n/)
      .map((r) => r.split(","));
    papers = rows
      .map((r) =>
        Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || "").trim()])),
      )
      .filter((p) =>
        ["yes", "true"].includes((p.verified || "").toLowerCase()),
      );
    
    fillSubjects();
  } catch {
    $("result").textContent = "";
    addCard("Papers could not be loaded. Please try again.");
  }
}

FILTERS.forEach((k) => $(k).addEventListener("change", fillSubjects));
$("subject").addEventListener("change", showPapers);
loadPapers();
