import { statsbombService } from "../../server/src/services/StatsBombservices.js";
import { footballInteligenceServices } from "../js/footballInteligenceServices.js";
import { lib } from "../js/lib.js";
import Chart from 'chart.js/auto';



export async function showAnalysisView(ctx) {
  const params = new URLSearchParams(ctx.querystring);

  const matchId = params.get("matchId")
  const competitionId = params.get("competitionId")
  const seasonId = params.get("seasonId")
  const matchEvents = await footballInteligenceServices.loadMatchEvents(matchId)
  const match = await footballInteligenceServices.loadMatch(competitionId, seasonId, matchId)
  const homeTeamId = match.home_team.home_team_id
  const awayTeamId = match.away_team.away_team_id
  const homeTeamName = match.home_team.home_team_name
  const awayTeamName = match.away_team.away_team_name

  

  const goals = matchEvents.filter(e =>
    e.period !== 5 &&
    (
        (e.type.name === "Shot" && e.shot.outcome.name === "Goal") ||
        e.type.name === "Own Goal Against"
    ))
  const homeTeamGoals = goals.filter(g =>
    (g.type.name === "Shot" && g.team.id === homeTeamId) ||
    (g.type.name === "Own Goal Against" && g.team.id === awayTeamId)
    )

  const awayTeamGoals = goals.filter(g =>
    (g.type.name === "Shot" && g.team.id === awayTeamId) ||
    (g.type.name === "Own Goal Against" && g.team.id === homeTeamId)
    )



  const homeView = document.getElementById("home-view")
  const dynamicView = document.getElementById("dynamic-view")

  homeView.hidden = true;

  const template = lib.html `
        <header class="analysis-header">

            <button type="button" class="back-btn">
                ← Back to Matches
            </button>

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
                <ul>${homeTeamGoals.map(g => lib.html`
                    <li>${g.player?.name ?? "Unknown"} - ${g.minute}'</li>`)}
                </ul>
        </div>

        <div class="away-goals">
            <h3>Away Goals</h3>
            <ul>${awayTeamGoals.map(g => lib.html`
                <li>${g.player?.name ?? "Unknown"} - ${g.minute}'</li>`)}
            </ul>
        </div>

        </div>

        </section>

        <label for="algorithm">Choose Algorithm:</label>

        <select id="algorithm">
            <option value="divide">Divide & Conquer</option>
            <option value="memoization">DP - Memoization</option>
            <option value="tabulation">DP - Tabulation</option>
        </select>

        <button @click=${async ()=>{
            const momentumValues = await footballInteligenceServices.loadDivideAndConquer(competitionId, seasonId, matchId)
            renderMomentumChart(momentumValues)}} id="start-analysis" type="button">
            ▶ Start Analysis
        </button>

        <div id="momentum-chart">
            <canvas id="momentum-canvas"></canvas>
        </div>
    ` 

    lib.render(template, dynamicView)
}


function renderMomentumChart(momentumValues) {

    const animatedValues = []
    
    const canvas = document.getElementById('momentum-canvas')

    if(!canvas){
        return
    }

    const existingChart = Chart.getChart(canvas)

    if (existingChart) {
        existingChart.data.datasets[0].data = momentumValues
        existingChart.update()
        return
    }

    const chart = new Chart(canvas, {
    type: 'line',

    data: {
        labels: momentumValues.map((value, index) => index),

        datasets: [{
            label: 'Match Momentum',
            data: animatedValues
        }]
    }
    })

    let currentMinute = 0

    const interval = setInterval(()=>{
        animatedValues.push(momentumValues[currentMinute])

        const chart = Chart.getChart(canvas)
        chart.update('none')

        currentMinute++

        if(currentMinute>=momentumValues.length){
            clearInterval(interval)
        }
    }, 100)
}


