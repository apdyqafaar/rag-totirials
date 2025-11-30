import { connectDB } from "../mongodb"
import { Document, Message } from "../schema"

export const createDocument=async(doc:any):Promise<void>=>{
   await connectDB()
   return await Document.create(doc)
}

export const getDocument=async(documentId:string):Promise<any>=>{
   await connectDB()
   return await Document.findOne({documentId})
}


export const getAllDocuments=async():Promise<any[]>=>{
   await connectDB()
   return await Document.find({}).sort({uploadedAt:-1})
}


export const updateDocument=async(documentId:String, updates:any):Promise<any>=>{
  await connectDB()
   return await Document.findOneAndUpdate(
    {documentId},
    updates,
    {new:true}
   )
}


export const deleteDocume=async(documentId:String):Promise<any>=>{
  await connectDB()
   return await Document.findOneAndDelete({documentId})
}



// messages
export const saveMessages=async(messages:any):Promise<void>=>{
   await connectDB()
   return await Message.create(messages)
}


export const getMessages=async(conversationId:string):Promise<void[]>=>{
   await connectDB()
   return await Message.find({conversationId}).sort({createsAt:-1})
}
