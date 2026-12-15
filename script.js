const STUDIO_EMAIL = "hello@klassikandkuthuwerk.de";

// JavaScript weekday numbers: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
const weeklySchedule = {
  2: [{ time: "18:30–20:00", title: "Semi-Classical × Pop & Indie", level: "Open Level" }],
  4: [{ time: "19:00–20:30", title: "Jazz & Latin Rhythm Fusion", level: "Improver" }],
  6: [{ time: "14:00–15:30", title: "Kuthu × Afro Groove", level: "All Levels" }]
};

document.getElementById("year").textContent = new Date().getFullYear();

// Repertoire filter buttons
const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
const cards = document.querySelectorAll(".card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    const selected = button.dataset.filter;
    cards.forEach((card) => {
      const match = selected === "all" || card.dataset.style === selected;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Monthly class calendar (Monday-first grid)
const monthLabel = document.getElementById("month-label");
const calGrid = document.getElementById("cal-grid");
const dayPanel = document.getElementById("day-panel");
const sessionInput = document.getElementById("selected-session");

let viewDate = new Date();
viewDate.setDate(1);
let selectedIso = null;

function formatIso(year, month, day) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function showDayClasses(iso, sessions) {
  dayPanel.innerHTML = "";
  const heading = document.createElement("strong");
  heading.textContent = `Classes on ${iso}`;
  dayPanel.appendChild(heading);

  sessions.forEach((item) => {
    const row = document.createElement("div");
    row.className = "day-class-row";

    const info = document.createElement("span");
    info.textContent = `${item.time} — ${item.title} (${item.level})`;

    const pickBtn = document.createElement("button");
    pickBtn.type = "button";
    pickBtn.className = "filter-btn";
    pickBtn.textContent = "Select for booking";
    pickBtn.addEventListener("click", () => {
      sessionInput.value = `${iso} · ${item.time} · ${item.title}`;
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
      sessionInput.focus();
    });

    row.append(info, pickBtn);
    dayPanel.appendChild(row);
  });
}

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  monthLabel.textContent = viewDate.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric"
  });

  calGrid.innerHTML = "";
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstWeekday; i += 1) {
    const spacer = document.createElement("div");
    spacer.className = "cal-cell empty";
    calGrid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateObj = new Date(year, month, day);
    const sessions = weeklySchedule[dateObj.getDay()] || [];
    const iso = formatIso(year, month, day);

    const cell = document.createElement(sessions.length ? "button" : "div");
    cell.className = "cal-cell";
    if (sessions.length) {
      cell.type = "button";
      cell.classList.add("has-class");
      if (iso === selectedIso) cell.classList.add("selected");
      cell.addEventListener("click", () => {
        selectedIso = iso;
        renderCalendar();
        showDayClasses(iso, sessions);
      });
    }

    const num = document.createElement("span");
    num.textContent = String(day);
    cell.appendChild(num);

    if (sessions.length) {
      const dot = document.createElement("span");
      dot.className = "cal-dot";
      dot.textContent = `${sessions.length} class`;
      cell.appendChild(dot);
    }

    calGrid.appendChild(cell);
  }
}

document.getElementById("prev-month").addEventListener("click", () => {
  viewDate.setMonth(viewDate.getMonth() - 1);
  renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
  viewDate.setMonth(viewDate.getMonth() + 1);
  renderCalendar();
});

renderCalendar();

// Booking form handler (opens pre-filled email; swap with fetch() for Formspree)
const bookingForm = document.getElementById("booking-form");
const bookingStatus = document.getElementById("booking-status");

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(bookingForm);
  const subject = encodeURIComponent(`Class Booking: ${data.get("session")}`);
  const body = encodeURIComponent(
    `Name: ${data.get("name")}\n` +
    `Email: ${data.get("email")}\n` +
    `Session: ${data.get("session")}\n` +
    `Level: ${data.get("level")}\n` +
    `Notes: ${data.get("notes") || "-"}`
  );

  bookingStatus.textContent = "Opening your email app with your booking details.";
  window.location.href = `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
});
