import express from "express";
import { statsbombService } from "./services/StatsBombservices.js"
import { momentumModel } from "./utils/momentumModel.js";
import { momentumAnalysisService } from "./services/momentumAnalysisService.js";

const app = express()

app.get("/api/competitions", async (req, res) => {
    try {
        const competitions = await statsbombService.getCompetitions()

        res.json(competitions)
    } catch (error) {
        console.error("Error loading competitions:", error)
        res.status(500).json({ error: "Failed to load competitions" })
    }
})

app.get("/api/seasons", async (req, res) => {
    try {
        const leagueId = Number(req.query.competitionId)

        const seasons = await statsbombService.getLeague(leagueId)

        res.json(seasons)

    } catch (error) {
        res.status(500).json({
            error: "Failed to load seasons"
        })
    }
})

app.get("/api/clubs", async (req, res) => {
    try {
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)

        const clubs = await statsbombService.getClubs(competitionId, seasonId)

        res.json(clubs)

    } catch (error) {
        console.error(error)

        res.status(500).json({
            error: "Failed to load clubs"
        })
    }
})

app.get("/api/matches", async (req, res)=>{
    try{
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)
        const clubId = Number(req.query.clubId)

        const matches = await statsbombService.getClubMatches(competitionId, seasonId, clubId)
        res.json(matches)
    }catch(error){
        console.error(error)

        res.status(500).json({
            error: "Failed to load matches"
        })
    }
})

app.get("/api/analyze", async (req, res)=>{
    try{
        const matchId = Number(req.query.matchId)

        const matchEvents = await statsbombService.getMatchEvents(matchId)
        res.json(matchEvents)
    }catch(error){
        console.error(error)

        res.status(500).json({
            error: "Failed to load match info"
        })
    }
})

app.get("/api/match", async (req, res)=>{
    try{
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)
        const matchId = Number(req.query.matchId)

        const match = await statsbombService.getMatch(competitionId, seasonId, matchId)
        if (!match) {
            return res.status(404).json({
            error: "Match not found"
        })
}
        res.json(match)
    }catch(error){
        console.error(error)

        res.status(500).json({
            error: "Failed to load match info"
        })
    }
})

app.get("/api/divideAndConquer", async(req, res)=>{
    try{
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)
        const matchId = Number(req.query.matchId)

        const match = await statsbombService.getMatch(competitionId, seasonId, matchId)
        const events = await statsbombService.getMatchEvents(matchId)

        const homeTeamId = match.home_team.home_team_id
        const awayTeamId = match.away_team.away_team_id

        const graphicResults = momentumAnalysisService.analyzeMatch(
            events,
            homeTeamId,
            awayTeamId,
            0.5,
            "divide")

        res.json(graphicResults)
    }catch(error){
        console.error(error)
        res.status(500).json({
            error: "Failed to analyze the match using algorithm Divide and Conquer!"
        })
    }
})



app.get("/api/memorization", async(req, res)=>{
    try{
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)
        const matchId = Number(req.query.matchId)

        const match = await statsbombService.getMatch(competitionId, seasonId, matchId)
        const events = await statsbombService.getMatchEvents(matchId)

        const homeTeamId = match.home_team.home_team_id
        const awayTeamId = match.away_team.away_team_id

        const graphicResults = momentumAnalysisService.analyzeMatch(
            events,
            homeTeamId,
            awayTeamId,
            0.5,
            "memorization")

        res.json(graphicResults)
    }catch(error){
        console.error(error)
        res.status(500).json({
            error: "Failed to analyze the match using algorithm Memorization!"
        })
    }
})

app.get("/api/tabulation", async(req, res)=>{
    try{
        const competitionId = Number(req.query.competitionId)
        const seasonId = Number(req.query.seasonId)
        const matchId = Number(req.query.matchId)

        const match = await statsbombService.getMatch(competitionId, seasonId, matchId)
        const events = await statsbombService.getMatchEvents(matchId)

        const homeTeamId = match.home_team.home_team_id
        const awayTeamId = match.away_team.away_team_id

        const graphicResults = momentumAnalysisService.analyzeMatch(
            events,
            homeTeamId,
            awayTeamId,
            0.5,
            "tabulation")

        res.json(graphicResults)
    }catch(error){
        console.error(error)
        res.status(500).json({
            error: "Failed to analyze the match using algorithm Tabulation!"
        })
    }
})



app.listen(3000, () => {
    console.log("Backend server running on port 3000")
})