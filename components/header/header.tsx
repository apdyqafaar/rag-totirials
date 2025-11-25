"use client"

import { FileTextIcon, RefreshCcw, Upload } from "lucide-react"
import { Button } from "../ui/button"

const Header = () => {
  return (
    <div className="border-b border-gray-200 ">
        <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between gap-3">
                {/* right side */}
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-accent rounded-lg">
                      <FileTextIcon className="w-6 h-6" />  
                    </div>
                    
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Rag Document Chat</h1>
                        <p className="text-muted-foreground">Upload documents and chat with them using AI</p>
                    </div>
                </div>

                {/* left side */}
                <div className="flex items-center gap-4 ">
                    <Button size={"sm"} variant={"default"} className="bg-rose-500 hover:bg-rose-600 transition-colors flex items-center text-white  hover:text-white cursor-pointer px-20 ">
            
                        <Upload className="w-4 h-4"/>
                        Upload
                    
                    </Button>
                    <div className="p-2 rounded-full bg-accent">

                        <RefreshCcw className="w-4 h-4 text-primary cursor-pointer"/> 
                    </div>
                   
                </div>
            </div>
        </div>
    </div>
  )
}

export default Header