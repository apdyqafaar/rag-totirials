import mongoose from "mongoose"


let isConnected=false

export async function connectDB():Promise<void> {
      try {
    if(isConnected) return

    if(!process.env.MONGODB_URI)throw new Error("Mongodb uri is required")

  
        await mongoose.connect(process.env.MONGODB_URI)
        isConnected=true
    } catch (error) {
        console.error("MongoDB connection failed ", error)
        throw error
    }
}