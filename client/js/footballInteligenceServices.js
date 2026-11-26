import { api } from "./footballInteligenceRequester.js"

const BASE_URL = "/api"

const endpoints = {
    loadCompetitions: `${BASE_URL}/competitions`,
    loadSeasons: `${BASE_URL}/seasons`,
    loadClubs: `${BASE_URL}/clubs`,
    loadMatches: `${BASE_URL}/matches`,
    loadMatchEvents: `${BASE_URL}/analyze`,
    loadMatch: `${BASE_URL}/match`,
    loadDivideAndConquer: `${BASE_URL}/divideAndConquer`,
    loadMemorization: `${BASE_URL}/memorization`,
    loadTabulation: `${BASE_URL}/tabulation`
}

async function loadCompetitions() {
    const competitions = await api.get(endpoints.loadCompetitions)

    return competitions
}

async function loadSeasons(competitionId){
    const seasons = await api.get(`${endpoints.loadSeasons}?competitionId=${encodeURIComponent(competitionId)}`)
    
    return seasons
}

async function loadClubs(competitionId, seasonId){
    const clubs = await api.get
    (`${endpoints.loadClubs}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}`)
    
    return clubs
}

async function loadMatches(competitionId, seasonId, clubId){

    const matches = await api.get(
        `${endpoints.loadMatches}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}&clubId=${encodeURIComponent(clubId)}`
    )

    return matches

}

async function loadMatchEvents(matchId){

    const matchEvents  = await api.get(
        `${endpoints.loadMatchEvents}?matchId=${encodeURIComponent(matchId)}`
    )

    return matchEvents
}

async function loadMatch(competitionId, seasonId, matchId) {
    const match = await api.get(
        `${endpoints.loadMatch}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}&matchId=${encodeURIComponent(matchId)}`
    )

    return match
}

async function loadDivideAndConquer(competitionId, seasonId, matchId) {

    const result = await api.get(
        `${endpoints.loadDivideAndConquer}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}&matchId=${encodeURIComponent(matchId)}`
    )

    return result
}

async function loadMemorization(competitionId, seasonId, matchId){

    const result = await api.get(
        `${endpoints.loadMemorization}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}&matchId=${encodeURIComponent(matchId)}`
    )

    return result
}

async function loadTabulation(competitionId, seasonId, matchId){

    const result  = await api.get(
        `${endpoints.loadTabulation}?competitionId=${encodeURIComponent(competitionId)}&seasonId=${encodeURIComponent(seasonId)}&matchId=${encodeURIComponent(matchId)}`
    )

    return result
}

export const footballInteligenceServices = {
    loadCompetitions,
    loadSeasons,
    loadClubs,
    loadMatches,
    loadMatchEvents,
    loadMatch,
    loadDivideAndConquer,
    loadMemorization,
    loadTabulation
}