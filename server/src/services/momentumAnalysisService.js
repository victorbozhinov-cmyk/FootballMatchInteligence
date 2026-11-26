import { momentumModel } from "../utils/momentumModel.js"
import { divideAndConquer } from "../algorithms/divideAndConquer.js"
import { memorization } from "../algorithms/memorization.js"
import { tabulation } from "../algorithms/tabulation.js"


function analyzeMatch(events, homeTeamId, awayTeamId, lambda, algorithm) {

    const homeTeamMetrics = momentumModel.calculateMatchMetrics(events, homeTeamId)
    const awayTeamMetrics = momentumModel.calculateMatchMetrics(events, awayTeamId)

    const homeTeamScores  = momentumModel.calculateMatchScores(homeTeamMetrics)
    const awayTeamScores = momentumModel.calculateMatchScores(awayTeamMetrics)

    const homeAdvantage = momentumModel.calculateMatchAdvantage(homeTeamScores, awayTeamScores).map(m=>m.advantage)

    if(homeAdvantage.length === 0){
        return []
    }


    if(algorithm==="divide"){
        return divideAndConquer.buildMomentumSegment(homeAdvantage, 0, homeAdvantage.length-1, lambda)
    }else if(algorithm==="memorization"){
        return memorization.buildMomentum(homeAdvantage, lambda)
    }else if(algorithm==="tabulation"){
        return tabulation.buildMomentum(homeAdvantage, lambda)
    }else{
        return []
    }

}

export const momentumAnalysisService = {
    analyzeMatch
}