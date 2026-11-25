import { momentumObjective } from "./momentumObjective.js"

function buildMomentum(advantageValues, lambda) {

    if(advantageValues.length === 0){
    return []
    }

    const step = 0.01
    const possibleValues = []

    for(let i = -1; i <= 1; i = Number((i + step).toFixed(2))){
        possibleValues.push(i)
    }

    const memo = []
    const parent = []

    for(let minute of advantageValues){
        parent.push(new Array(possibleValues.length).fill(null))
    }

    for(let minute of advantageValues){
        memo.push(new Array(possibleValues.length).fill(null))
    }

    

    function solve(minute, valueIndex){

        if(memo[minute][valueIndex]!==null){
            return memo[minute][valueIndex]
        }

        const momentum = possibleValues[valueIndex]
        const advantage = advantageValues[minute]

        const cost = momentumObjective.calculateAccuracyCost(momentum, advantage)
        
        if(minute === 0){
            
            return memo[minute][valueIndex] = cost

        }

        let minCost = Infinity


            for(let i=0;i<possibleValues.length;i++){
                
                const previousMomentum = possibleValues[i]
                const previousCost = solve(minute-1, i)
                const smoothnessCost = momentumObjective.calculateSmoothnessCost(previousMomentum, momentum, lambda)
                const totalCost = previousCost + cost + smoothnessCost

                if(totalCost<minCost){
                    minCost = totalCost
                    parent[minute][valueIndex] = i 
                }

            }

            memo[minute][valueIndex] = minCost
            return minCost
    

    }


    const lastMinute = advantageValues.length - 1
    let bestCost = Infinity
    let bestValueIndex = -1

    for(let i=0; i<possibleValues.length;i++){
        const cost = solve(lastMinute, i)

        if(cost<bestCost){
            bestCost = cost
            bestValueIndex = i
        }
    }


    const momentumValues = []
    let currentValueIndex = bestValueIndex
    
    for(let i = lastMinute ; i>=0; i--){

        momentumValues.push(possibleValues[currentValueIndex])
        currentValueIndex = parent[i][currentValueIndex]
    }

    return momentumValues.reverse()

}


export const memorization = {
    buildMomentum
}

