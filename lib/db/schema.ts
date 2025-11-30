import mongoose from "mongoose";

const DocumentSchema= new mongoose.Schema({
    documentId:{type:String, required:true, unique:true},
    title:{type:String, required:true},
    filename:{type:String, required:true},
    filetype:{type:String, required:true},
    filesize:{type:Number, required:true},
    uploadedAt:{type:Date, default:Date.now()},
    processedAt:{type:Date},
    status:{
        type:String,
        enum:["uploading","processing", "completed","error"],
        default:"uploading"
    },
    errorMessage:{type:Number},
    chunkCount:{type:Number},
    vectorCount:{type:Number},
    contentLength:{type:String}
    
},{
        timestamps:true
    }
)


const messageSchema=new mongoose.Schema({
    id:{type:String, required:true},
    conversationId:{type:String, required:true},
    role:{type:String, enum:["user", "assistant"], required:true},
    content:{type:String, required:true},
    documentId:{type:String},
    context:{type:String}
},{
    timestamps:true
})

export const Document=mongoose.models.Document || mongoose.model("Document",DocumentSchema)
export const Message=mongoose.models.Message || mongoose.model("Message",messageSchema)