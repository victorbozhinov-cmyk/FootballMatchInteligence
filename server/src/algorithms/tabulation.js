import { momentumObjective } from "./momentumObjective.js";

function buildMomentum(advantageValues, lambda){

    if(advantageValues.length === 0){
        return []
    }

    const step = 0.01
    const possibleValues = []

    for(let i = -1; i <= 1; i = Number((i + step).toFixed(2))){
        possibleValues.push(i)
    }

    const dp = []
    const parent = []

    for(let minute of advantageValues){
        dp.push(new Array(possibleValues.length).fill(null))
        parent.push(new Array(possibleValues.length).fill(null))
    }

    const firstMinuteAdvantage = advantageValues[0]

    for(let i=0; i<possibleValues.length; i++){
        const accuracyCost = momentumObjective.calculateAccuracyCost(possibleValues[i], firstMinuteAdvantage)
        dp[0][i] = accuracyCost
    }

    for(let i=1; i<advantageValues.length;i++){

        const minuteAdvantage = advantageValues[i]
        

        for(let j=0;j<possibleValues.length;j++){

            const momentumValue = possibleValues[j]

            const accuracyCost = momentumObjective.calculateAccuracyCost(momentumValue, minuteAdvantage)
            
            let minCost = Infinity

            for(let k = 0; k < possibleValues.length; k++){

            const previousMomentum = possibleValues[k]
            const previousCost = dp[i-1][k]

            const smootnessCost = momentumObjective.calculateSmoothnessCost(previousMomentum, momentumValue, lambda)

            const totalCost = accuracyCost+previousCost+smootnessCost

            if(totalCost<minCost){
                minCost = totalCost
                parent[i][j] = k
                
            }

            }

            dp[i][j] = minCost


        }
    }


    const lastMinute = advantageValues.length - 1
    let bestCost = Infinity
    let bestValueIndex = -1

    for(let i=0; i<possibleValues.length;i++){

        const currentCost = dp[lastMinute][i]

        if(currentCost<bestCost){
            bestCost = currentCost
            bestValueIndex = i
        }
    }

    const momentumValues = []
    let currentValueIndex = bestValueIndex

    for(let i=lastMinute; i>=0; i--){
        momentumValues.push(possibleValues[currentValueIndex])

        currentValueIndex = parent[i][currentValueIndex]
    }

    return momentumValues.reverse()

    
}

export const tabulation = {
    buildMomentum
}