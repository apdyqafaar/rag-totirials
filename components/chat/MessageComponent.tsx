import { UIMessage } from 'ai'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { BotIcon, User } from 'lucide-react'
import {Streamdown} from"streamdown"
import { spawn } from 'child_process'


const MessageComponent = ({messages, status}:{messages:UIMessage[] , status:"submitted"|"streaming"}) => {
  return (
    messages.map((message)=>(
      <div key={message.id} className={`flex ${message.role==="user"?"justify-end":"justify-start"}`}>
        <div className={`flex items-start space-x-3 max-w-2xl ${message.role==="user"?"flex-row-reverse space-x-reverse":""}`}>
        
            <Avatar>
              {
                message.role==="user"?(
                  <AvatarFallback className='bg-rose-500 text-white text-xs'>
                    <User className='w-3 h-3'/>
                  </AvatarFallback>
                ):(
                    <AvatarFallback className=' text-white text-xs'>
                    <BotIcon className='w-3 h-3 text-rose-500'/>
                  </AvatarFallback>
                )
              }
              
            </Avatar>
     

          <div className={`px-3 py-4 rounded-lg ${message.role==="user"?"bg-rose-500 text-white":"bg-gray-50 text-foreground"}`}>
            <div className="text-sm text-leading-relaxed font-normal">
             {
              message.parts.map((part, i)=>{
                switch(part.type){
                  case "text":
                    return message.role==="assistant"?(
                       <Streamdown parseIncompleteMarkdown key={i+22} >{part.text}</Streamdown>
                    ):(
                      <span key={i+44}>{part.text}</span>
                    )
                  default:
                    return null
                }
              })
             }
            </div>
          </div>

        </div>
      </div>
    ))
  )
}

export default MessageComponent