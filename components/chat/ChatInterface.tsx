"use client"

import { DefaultChatTransport, UIMessage } from "ai"
import { useState } from "react"
import {useChat}from"@ai-sdk/react"
import { toast } from "sonner"
import Header from "./header"
import { BotIcon } from "lucide-react"
import MessageComponent from "./MessageComponent"
import FormComponent from "./from"
interface ChatInterfaceProps{
    selectedDocumentId:string,
    initialMessages:UIMessage[],
    documentTitle:string
}
const ChatInterface = ({selectedDocumentId, initialMessages, documentTitle}:ChatInterfaceProps) => {
  const [input, setInput]=useState("")

  const {messages, sendMessage, status, error, stop} =useChat({
   id:selectedDocumentId,
   messages:initialMessages,
   transport:new DefaultChatTransport({
      api:'/api/chat',
     prepareSendMessagesRequest({messages}){
      return{
        body:{
          message:messages[messages.length-1],
          selectedDocumentId,
        }
      }
     }
   }),
   onError:(error)=>{
    console.log("client chat error",error)
    toast.error(error.message)
   }
  })



  // sending the message
  const handleSendMessage=(e:React.FormEvent<HTMLElement>)=>{
    e.preventDefault()
    if(input.trim() && status==="ready"){
      sendMessage({text:input})
      setInput("")
    }
  }
  return (
    <div className="h-screen w-full flex flex-col">
      <Header documentTitle={documentTitle}/>

      <div className="flex-1 overflow-y-auto">
     <div className="max-w-4xl mx-auto space-y-6">
         {
          messages.length===0?(
            <div className="text-center py-20">
              <div className="w-16 h-16 mx-auto  bg-red-100 rounded-full flex items-center justify-center">
                <BotIcon className="h-8 w-8 text-rose-500"/>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Start a conversation</h3>
              <p className="text-gray-500">
                Ask me anything about your document! I'm here to help.
              </p>
            </div>
          ):(
      
          <MessageComponent messages={messages} status={status as any}/>
          
          )
        }
     </div>
      </div>

      <FormComponent status={status as any} setInput={setInput} handleSendMessage={handleSendMessage as any} input={input}/>
    </div>
  )
}

export default ChatInterface
