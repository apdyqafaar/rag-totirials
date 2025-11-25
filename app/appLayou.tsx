"use server"

import Header from "@/components/header/header"
import MainContent from "@/components/main/mainContent"

const Applayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
        {/* header */}
        <Header/>

        <MainContent/>


        {/* footer */}
        <div className="py-5 text-center border-t">
            <p className="text-sm text-muted-foreground font-medium">RAG System Demo - Upload documents and chat with them using Ai</p>
        </div>
    </div>
  )
}

export default Applayout