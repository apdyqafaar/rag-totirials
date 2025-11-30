"use client"

import { Send } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

interface FormPageProps{
    status:"ready"|"streaming"|"submitted",
    input:string,
    setInput:(value:string)=>void,
    handleSendMessage:()=>void
}
const FormComponent = ({status, input, setInput,handleSendMessage}:FormPageProps) => {
  return (
    <div className="max-w-2xl mx-auto w-full py-10">
        <form onSubmit={handleSendMessage} className="flex space-x-3">
            <Input className="flex-1"
            value={input}
            placeholder="Type your message..."
            onChange={(e)=>setInput(e.target.value)}
            disabled={status!=="ready"}
            />
            <Button
             type="submit"
             disabled={status!=="ready" || !input.trim()}
             
            >
                <Send className="w-4 h-4"/>
            </Button>
        </form>
    </div>
  )
}

export default FormComponent