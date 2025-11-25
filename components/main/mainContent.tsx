"use client"
import { Loader2, MessageSquare, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import FileUploader from "../file-uploaded"
import axios from "axios"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import DocumentLists, { DocumentProbs } from "../document-lists"


const MainContent = () => {
    const [documents, setDocuments]=useState<DocumentProbs[]>([])
    const [isPending, setIsPending]=useState(false)



  const loadDocuments = async () => {
  setIsPending(true);

  try {
    const res = await axios.get("/api/documents");
    console.log(res.data?.documents)
    setDocuments(res.data?.documents);
    // console.log("documents", documents)
  } catch (error ) {
    let err = error as any
    console.log(err?.response?.data?.error );
    toast.warning(err?.response?.data?.error||"Failed to load documents");
  } finally {
    setIsPending(false);
  }
};


useEffect(()=>{
loadDocuments()
},[])

  

    const handleFileProcess=(result:{documentId:string, filename:string})=>{
       
        loadDocuments()
    }


    const handleDetleteDocumentUi=(id:string)=>{
      setDocuments(documents.filter(doc=>doc.documentId !== id))
    }
  return (
    <div className=' flex-1 mx-auto container px-4 py-8 bg-background'>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* upload section */}
           
            <div className="md:col-span-2">
                <Card>
                    <CardHeader >
                        <CardTitle className="flex items-center gap-2">
                            <Upload className="w-5 h-5"/>
                            Upload Document
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                    <FileUploader onfileProcessed={handleFileProcess} maxSize={100 * 1024 *1024}/>
                    </CardContent>
                </Card>
            </div>

            {/* document library */}
           
            <div>
              {
                isPending?(
                  <div className="py-10 mb-6 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin text-red-500"/>
                  </div>
                ):(
                  <DocumentLists documents={documents} ondeleteDOcument={handleDetleteDocumentUi}/> 
                )
              }
  


                <Card className="mt-8 border-0 ">
                  <CardHeader className="border-0">
                    <CardTitle className="text-lg">
                        How it works
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 border-0">
                    <div className="flex gap-3 ">
                        <div className="bg-accent text-sm font-medium flex items-center justify-center w-6 h-6 rounded">1</div>
                        <div>
                            <div className="text-sm font-medium text-foreground">
                                Upload document
                            </div>
                            <div className="text-xs text-muted-foreground">PDF, DOCX, TXT, or MD File</div>
                        </div>
                    </div>

                    <div className="flex gap-3 ">
                        <div className="bg-accent text-sm font-medium flex items-center justify-center w-6 h-6 rounded">2</div>
                        <div>
                            <div className="text-sm font-medium text-foreground">
                                Ai processing
                            </div>
                            <div className="text-xs text-muted-foreground">Documents are chunked and embedded</div>
                        </div>
                    </div>

                    <div className="flex gap-3 ">
                        <div className="bg-accent text-sm font-medium flex items-center justify-center w-6 h-6 rounded">3</div>
                        <div>
                            <div className="text-sm font-medium text-foreground">
                                Click Chat Button
                            </div>
                            <div className="text-xs text-muted-foreground">CLick the chat button icon on any completed document</div>
                        </div>
                    </div>
                  </CardContent>
                </Card>

                 <Card className="mt-8 border-0 ">
                  <CardHeader className="border-0">
                    <CardTitle className="text-lg flex items-center">
                        <MessageSquare className="w-5 h-5 mr-3"/>
                        Ready to Chat
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 border-0">
                    <p className="mb-5 text-sm text-muted-foreground">You have 1 document ready to chat</p>
                    <div className="flex items-center gap-3">
                        <div   className="w-8 h-8 bg-rose-500 flex items-center justify-center rounded-full shrink-0">
                          <MessageSquare className="w-4 h-4  text-gray-200"/>  
                        </div >
                        <div>
                            <div className="text-foreground font-medium text-sm">How to start chating</div>
                            <div className="text-xs text-muted-foreground">Click the chat icon next to any completed document the list above</div>
                        </div>
                        
                    </div>
                  </CardContent>
                </Card>
            </div>
        </div>
    </div>
  )
}

export default MainContent