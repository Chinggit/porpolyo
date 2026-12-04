(function () {
  const grid = document.querySelector("[data-contribution-grid]");
  const count = document.querySelector("[data-contribution-count]");
  const status = document.querySelector("[data-contribution-status]");

  if (!grid || !count || !status) return;

  function isValidDay(day) {
    return (
      day &&
      typeof day.date === "string" &&
      !Number.isNaN(Date.parse(`${day.date}T00:00:00Z`)) &&
      Number.isInteger(day.count) &&
      day.count >= 0 &&
      Number.isInteger(day.level) &&
      day.level >= 0 &&
      day.level <= 4
    );
  }

  async function loadContributions() {
    try {
      const response = await fetch("https://github-contributions-api.jogruber.de/v4/Chinggit?y=last");
      if (!response.ok) {
        throw new Error(`Contribution service returned HTTP ${response.status}`);
      }

      const data = await response.json();
      if (
        !data ||
        !Array.isArray(data.contributions) ||
        data.contributions.length === 0 ||
        !data.total ||
        !Number.isInteger(data.total.lastYear) ||
        data.total.lastYear < 0 ||
        !data.contributions.every(isValidDay)
      ) {
        throw new Error("Contribution service returned invalid data");
      }

      const total = data.contributions.reduce((sum, day) => sum + day.count, 0);
      if (total !== data.total.lastYear) {
        throw new Error("Contribution count does not match daily activity");
      }

      const firstDayOffset = new Date(`${data.contributions[0].date}T00:00:00Z`).getUTCDay();
      const days = [...Array(firstDayOffset).fill(null), ...data.contributions];
      while (days.length % 7 !== 0) days.push(null);

      const cells = days.map((day) => {
        const dot = document.createElement("span");
        dot.className = "contribution-dot";
        dot.setAttribute("aria-hidden", "true");

        if (day) {
          dot.dataset.level = String(day.level);
          dot.title = `${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`;
        }

        return dot;
      });

      grid.replaceChildren(...cells);
      grid.setAttribute(
        "aria-label",
        `${new Intl.NumberFormat("en-US").format(data.total.lastYear)} GitHub contributions in the last year`,
      );
      grid.setAttribute("aria-busy", "false");
      count.textContent = `${new Intl.NumberFormat("en-US").format(data.total.lastYear)} contributions in the last year`;
      status.textContent = "";
    } catch (error) {
      console.error("Unable to load GitHub contributions.", error);
      grid.setAttribute("aria-busy", "false");
      count.textContent = "Contribution data unavailable";
      status.textContent = "Could not load the live graph. Use the GitHub profile link to view your activity.";
    }
  }

  loadContributions();
})();
