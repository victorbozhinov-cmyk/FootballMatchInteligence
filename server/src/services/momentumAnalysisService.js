import { momentumModel } from "../utils/momentumModel.js"
import { divideAndConquer } from "../algorithms/divideAndConquer.js"


function analyzeMatch(events, homeTeamId, awayTeamId, lambda) {

    const homeTeamMetrics = momentumModel.calculateMatchMetrics(events, homeTeamId)
    const awayTeamMetrics = momentumModel.calculateMatchMetrics(events, awayTeamId)

    const homeTeamScores  = momentumModel.calculateMatchScores(homeTeamMetrics)
    const awayTeamScores = momentumModel.calculateMatchScores(awayTeamMetrics)

    const homeAdvantage = momentumModel.calculateMatchAdvantage(homeTeamScores, awayTeamScores).map(m=>m.advantage)

    if(homeAdvantage.length === 0){
        return []
    }

    const algorithmResult = divideAndConquer.buildMomentumSegment(homeAdvantage, 0, homeAdvantage.length-1, lambda)

    return algorithmResult
}

export const momentumAnalysisService = {
    analyzeMatch
}