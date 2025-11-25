import { nanoid } from "nanoid"

export const GenerateNaonoId=(context:string="")=>{
    let prepareId=nanoid()
    let id=`${context}_${prepareId}`
    return id
}