import { momentumModel } from "../utils/momentumModel.js"
import { divideAndConquer } from "../algorithms/divideAndConquer.js"
import { memorization } from "../algorithms/memorization.js"
import { tabulation } from "../algorithms/tabulation.js"
import { momentumObjective } from "../algorithms/momentumObjective.js"

function analyzeMatch(events, homeTeamId, awayTeamId, lambda, algorithm) {

    const homeTeamMetrics = momentumModel.calculateMatchMetrics(events, homeTeamId)
    const awayTeamMetrics = momentumModel.calculateMatchMetrics(events, awayTeamId)

    const homeTeamScores  = momentumModel.calculateMatchScores(homeTeamMetrics)
    const awayTeamScores = momentumModel.calculateMatchScores(awayTeamMetrics)

    const homeAdvantage = momentumModel.calculateMatchAdvantage(homeTeamScores, awayTeamScores).map(m=>m.advantage)

    if(homeAdvantage.length === 0){
        return {
        momentumValues: [],
        executionTime: 0,
        totalCost: null,
        algorithm,
        dataPoints: 0
        }
    }


    let momentumValues = []
    const startTime = performance.now()

    if(algorithm==="divide"){
        momentumValues = divideAndConquer.buildMomentumSegment(homeAdvantage, 0, homeAdvantage.length-1, lambda)
    }else if(algorithm==="memorization"){
        momentumValues = memorization.buildMomentum(homeAdvantage, lambda)
    }else if(algorithm==="tabulation"){
        momentumValues = tabulation.buildMomentum(homeAdvantage, lambda)
    }

    const endTime = performance.now()
    const executionTime = endTime - startTime
    const totalCost = momentumObjective.calculateTotalCost(momentumValues, homeAdvantage, lambda)

    return {
    momentumValues,
    executionTime,
    totalCost,
    algorithm,
    dataPoints: momentumValues.length
    }

}

export const momentumAnalysisService = {
    analyzeMatch
}