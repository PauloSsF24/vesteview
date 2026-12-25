import { cache } from "react"
import { session } from "./data"
import { wearToday } from "./wear-day"
import { buildRotation, type Wear } from "./rotation"

export const rotationData=cache(async()=>{
  const {db,id}=await session()
  const today=wearToday()
  const rows:Wear[]=[]
  try {
    for(let start=0;;start+=200){
      const {data,error}=await db.from("outfit_history").select("wear_day,piece_ids")
        .eq("user_id",id).lte("wear_day",today).order("worn_at",{ascending:false}).order("id")
        .range(start,start+199)
      if(error || !data) return undefined
      rows.push(...data as Wear[])
      if(data.length<200) break
    }
    return buildRotation(rows,today)
  } catch {
    return undefined
  }
})
