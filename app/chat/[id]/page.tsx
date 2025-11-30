"use server"

import ChatInterface from "@/components/chat/ChatInterface"
import { getDocument, getMessages } from "@/lib/db/logic/document"
import { connectDB } from "@/lib/db/mongodb"
import {UIMessage}from "ai"
import { redirect } from "next/navigation"

const loadChat=async(documentId:string):Promise<UIMessage[]> => {
  try {
    await connectDB()
    const messages=await getMessages(documentId)

    return messages.map((msg:any)=>({
      id:msg.id,
      role:msg.role as "user"|"assistant" | "system",
      parts:[{type:"text"  as const, text:msg.content}],
      createdAt:msg.createdAt
    
    }))
  } catch (error) {
    console.log("Error loading chat",error)
    return []
  }
}

const Chatpage = async({ params }: { params: { id: string } }) => {
  const { id } = await params;

  const document=await getDocument(id)
  if(!document)redirect("/")

    const initialMessages=await loadChat(id)
  return (
    <>
     <ChatInterface selectedDocumentId={id} initialMessages={initialMessages} documentTitle={document.title as string}/>
    </>
  );
};

export default Chatpage;
