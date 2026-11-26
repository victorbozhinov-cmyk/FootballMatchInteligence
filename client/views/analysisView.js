import { statsbombService } from "../../server/src/services/StatsBombservices.js";
import { footballInteligenceServices } from "../js/footballInteligenceServices.js";
import { lib } from "../js/lib.js";
import Chart from "chart.js/auto";

export async function showAnalysisView(ctx) {
  const params = new URLSearchParams(ctx.querystring)

  const matchId = params.get("matchId")
  const competitionId = params.get("competitionId")
  const seasonId = params.get("seasonId")
  const matchEvents =
    await footballInteligenceServices.loadMatchEvents(matchId)
  const match = await footballInteligenceServices.loadMatch(
    competitionId,
    seasonId,
    matchId,
  );
  const homeTeamId = match.home_team.home_team_id
  const awayTeamId = match.away_team.away_team_id
  const homeTeamName = match.home_team.home_team_name
  const awayTeamName = match.away_team.away_team_name

  const goals = matchEvents.filter(
    (e) =>
      e.period !== 5 &&
      ((e.type.name === "Shot" && e.shot.outcome.name === "Goal") ||
        e.type.name === "Own Goal Against"),
  );
  const homeTeamGoals = goals.filter(
    (g) =>
      (g.type.name === "Shot" && g.team.id === homeTeamId) ||
      (g.type.name === "Own Goal Against" && g.team.id === awayTeamId),
  );

  const awayTeamGoals = goals.filter(
    (g) =>
      (g.type.name === "Shot" && g.team.id === awayTeamId) ||
      (g.type.name === "Own Goal Against" && g.team.id === homeTeamId),
  );

  const homeView = document.getElementById("home-view");
  const dynamicView = document.getElementById("dynamic-view");

  homeView.hidden = true;

  const template = lib.html`
  <div class="analysis-view">
    <header class="analysis-header">
      <button type="button" class="back-btn">← Back to Matches</button>

      <h1>Match Analysis</h1>
    </header>

    <section class="match-overview">
      <div class="match-scoreboard">
        <h2 class="home-team">${homeTeamName}</h2>

        <h2 class="final-score">${match.home_score} : ${match.away_score}</h2>

        <h2 class="away-team">${awayTeamName}</h2>
      </div>

      <div class="match-goals">
        <div class="home-goals">
          <h3>Home Goals</h3>
          <ul>
            ${homeTeamGoals.map(
              (g) => lib.html` <li>
                ${g.player?.name ?? "Unknown"} - ${g.minute}'
              </li>`,
            )}
          </ul>
        </div>

        <div class="away-goals">
          <h3>Away Goals</h3>
          <ul>
            ${awayTeamGoals.map(
              (g) => lib.html` <li>
                ${g.player?.name ?? "Unknown"} - ${g.minute}'
              </li>`,
            )}
          </ul>
        </div>
      </div>
    </section>


        <section class="momentum-section">

        <h2 class="section-title">Match Momentum</h2>

        <div class="analysis-controls">

    <label for="algorithm">Choose Algorithm:</label>

    <select id="algorithm">
      <option value="divide">Divide & Conquer</option>
      <option value="memorization">DP - Memoization</option>
      <option value="tabulation">DP - Tabulation</option>
    </select>

    <button
      @click="${async () => {
        const algorithm = document.getElementById("algorithm").value;
        let momentumValues = [];

        if (algorithm === "divide") {
          momentumValues =
            await footballInteligenceServices.loadDivideAndConquer(
              competitionId,
              seasonId,
              matchId,
            )
        } else if (algorithm === "memorization") {
          momentumValues = await footballInteligenceServices.loadMemorization(
            competitionId,
            seasonId,
            matchId,
          )
        } else if (algorithm === "tabulation") {
          momentumValues = await footballInteligenceServices.loadTabulation(
            competitionId,
            seasonId,
            matchId,
          )
        }

        if (momentumValues.length === 0) {
          return
        }

        renderMomentumChart(momentumValues, homeTeamName, awayTeamName);
      }}"
      id="start-analysis"
      type="button"
    >
      ▶ Start Analysis
    </button>
    </div>
    

    <div id="momentum-chart">
      <canvas id="momentum-canvas"></canvas>

      <div class="momentum-home-label" hidden>${homeTeamName}</div>
      <div class="momentum-away-label" hidden>${awayTeamName}</div>
    </div>

    <div id="momentum-legend" hidden>
      <span>
        <span id="home-legend-color">●</span>
        ${homeTeamName} (Home)
      </span>

      <span>
        <span id="away-legend-color">●</span>
        ${awayTeamName} (Away)
      </span>
    </div>
    </section>
    </div>
  `;

  lib.render(template, dynamicView);
}

let momentumAnimationInterval = null;

function renderMomentumChart(momentumValues, homeTeamName, awayTeamName) {
  if (momentumAnimationInterval !== null) {
    clearInterval(momentumAnimationInterval)
    momentumAnimationInterval = null
  }

  const animatedValues = [];
  let currentMinute = 0;

  const canvas = document.getElementById("momentum-canvas")

  if (!canvas) {
    return;
  }

  document.getElementById("home-legend-color").style.color = "blue"
  document.getElementById("away-legend-color").style.color = "red"

  document.getElementById("momentum-legend").hidden = false

  const homeLabel = document.querySelector(".momentum-home-label")
  const awayLabel = document.querySelector(".momentum-away-label")

  homeLabel.hidden = false
  awayLabel.hidden = false

  const existingChart = Chart.getChart(canvas)

  if (existingChart) {
    existingChart.data.labels = momentumValues.map((value, index) => index)
    existingChart.data.datasets[0].data = animatedValues
    existingChart.update("none")

    momentumAnimationInterval = setInterval(() => {
      animatedValues.push(momentumValues[currentMinute])

      const chart = Chart.getChart(canvas)
      chart.update("none")

      currentMinute++

      if (currentMinute >= momentumValues.length) {
        clearInterval(momentumAnimationInterval)
        momentumAnimationInterval = null
      }
    }, 100)
    return
  }

  const chart = new Chart(canvas, {
    type: "line",

    data: {
      labels: momentumValues.map((value, index) => index),

      datasets: [
        {
          label: "Match Momentum",
          data: animatedValues,

          fill: {
            target: "origin",
            above: "rgba(0, 0, 255, 0.2)",
            below: "rgba(255, 0, 0, 0.2)",
          },

          borderColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea, scales } = chart;

            if (!chartArea) {
              return "blue";
            }

            const zeroY = scales.y.getPixelForValue(0);

            const gradient = ctx.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom,
            );

            const zeroPosition = Math.max(
              0,
              Math.min(1, (zeroY - chartArea.top) / chartArea.height),
            );

            gradient.addColorStop(0, "blue");
            gradient.addColorStop(zeroPosition, "blue");
            gradient.addColorStop(zeroPosition, "red");
            gradient.addColorStop(1, "red");

            return gradient;
          },

          cubicInterpolationMode: "monotone",
        },
      ],
    },

    options: {
      responsive: true,

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        x: {
          title: {
            display: true,
            text: "Minutes",
            align: "start",
            color: "#cbd5e1",
            font: {
              size: 16,
              weight: "bold",
            },
          },

          grid: {
            color: "rgba(0, 0, 0, 0.1)",
            lineWidth: 0.5,
          },
        },

        y: {
          ticks: {
            display: false,
          },

          grid: {
            color: (context) =>
              context.tick.value === 0 ? "black" : "rgba(0, 0, 0, 0.1)",

            lineWidth: (context) => (context.tick.value === 0 ? 1.5 : 0.5),

            z: 1,
          },
        },
      },
    },
  })

  momentumAnimationInterval = setInterval(() => {
    animatedValues.push(momentumValues[currentMinute])

    const chart = Chart.getChart(canvas)
    chart.update("none")

    currentMinute++

    if (currentMinute >= momentumValues.length) {
      clearInterval(momentumAnimationInterval)
      momentumAnimationInterval = null
    }
  }, 100)
}
