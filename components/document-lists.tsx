import { AlertCircle, CheckCircle2, Clock, FileText, Loader2, MessageSquare, Trash2 } from "lucide-react"
import { Badge } from "./ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import Link from "next/link"
import { Button } from "./ui/button"
import { useState } from "react"
import { toast } from "sonner"
import axios from "axios"


export interface DocumentProbs{
    documentId:string,
    title:string,
    filename:string,
    filesize:number,
    filetype:string,
    uploadedAt:string,
    processedAt?:string,
    status:"uploading"| "processing"| "completed"|"error",
    chunkCount?:number,
    vectorCount?:number,
    contentLength?:number,
  
}

interface documentLIst{
  documents:DocumentProbs[],
    ondeleteDOcument:(id:string)=>void
}

const DocumentLists = ({documents, ondeleteDOcument }:documentLIst) => {
  const [docDeleteId, setDocDeleteId]=useState<string>("")
  const [ispending, setIspending]=useState(false)

  const formatDate=(date:string)=>{
   return new Intl.DateTimeFormat("en-US",{
    year:"numeric",
    month:"numeric",
    hour:"2-digit",
    minute:"2-digit"
   }).format(new Date(date))
  }


  const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes === 0) return '0 Bytes';
  
  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const exponent = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, exponent);
  
  return `${size.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
};


  // get icone status
  const getIcon=(status:DocumentProbs["status"])=>{
    switch (status){
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-500"/>
      case "processing":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin"/>
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500"/>
      default: 
        return <Clock className="w-4 h-4 text-yellow-500"/>
    }
  }

  const getStatusBadge=(status:DocumentProbs["status"])=>{
    const varients={
      completed:"default" as const,
      processing:"secondary" as const,
      uploading:"outline" as const,
      error:"destructive" as const,
      pending:"outline" as const
    }



    return (
      <Badge variant={varients[status]}>
    {
      status.charAt(0).toLocaleUpperCase() +status.slice(1)
    }
  </Badge>
    )
  }


   // delete api function
    const deleteDocument=async(docmentId:string)=>{
      if(!docmentId) return
      try {
        // setIspending(true)
        setDocDeleteId(docmentId)
        console.log(docmentId)

        const result=await axios.delete(`/api/documents?documentId=${docmentId}`)
        if(result.data || result.data.success){
          toast.success("Domuent was deleted successfully")
        }
        ondeleteDOcument(docmentId)
          setDocDeleteId("")
      } catch (error) {
          setDocDeleteId("")
        console.error(error)
        toast.error("Failed to delete the document")
      }finally{
        setIspending(false)
      }
    }

  if(documents.length===0){
    return (
      <Card className="border-0">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
          <span>Document Library</span>
          <Badge variant={"secondary"}>0</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-muted-foreground flex items-center justify-center flex-col"> 
            <FileText className="w-12 h-12 mb-4 opacity-40 text-center"/>
            <p>No documents were uploaded yet </p>
            <p className="text-xs">Upload a document to get started</p>
          </div>
        </CardContent>
      </Card>
    )
  }
  return (
   <Card className="border-0">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
          <span>Document Library</span>
          <Badge variant={"destructive"} className="text-balance">{documents?.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
         <div className="space-y-4 max-h-96 overflow-y-auto border-t border-border">
          {
            documents.map(doc=>(
              <div key={doc.documentId}
              className="flex items-start gap-4 p-4 hover:bg-accent rounded-lg transition-colors"
              >
                <div className=" shrink-0 p-2 bg-accent rounded-lg">
                  <FileText className="w-5 h-5 text-gray-600"/>
                </div>

                {/* doc info */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-sm truncate">{doc.title}</h3>
                      <p className="text-xs text-muted-foreground truncate"></p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {getIcon(doc.status)}
                      {getStatusBadge(doc.status)}
                    </div>
                  </div>

                  {/* metadata */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="bg-accent">{doc.filetype?.toUpperCase()}</span>
                    <span className="bg-accent">{formatFileSize(doc?.filesize)}</span>
                    <span className="bg-accent">{formatDate(doc.uploadedAt)}</span>
                  </div>

                  {/* processing status */}
                  {
                    doc.status==="completed"&&(
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {doc.chunkCount&& <span>{doc.chunkCount} chunks</span>}
                        {doc.vectorCount&& <span>{doc.vectorCount} vectors</span>}
                        {doc.contentLength&& <span>{doc.contentLength.toLocaleString()} charts</span>}
                      </div>
                    )
                  }

                  {/* processing time */}
                  {
                    doc.processedAt&&(
                      <div className="text-muted-foreground text-xs">
                        Processed:{formatDate(doc.processedAt)}
                      </div>
                    )
                  }
                </div>
                <div className="flex items-start space-x-2 shrink-0">
                  {
                    doc.status==="completed"&&(
                      <Link href={`/chat/${doc.documentId}`} className="bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer rounded-lg">
                        <Button
                        variant={"ghost"}
                        size={"icon"}
                        title="Chat with document"
                        className="hover:bg-rose-600 cursor-pointer"
                        >
                          <MessageSquare className="w-5 h-5 text-white"/>
                        </Button>
                      </Link>
                    )
                  }
                   <Button
                        variant={"ghost"}
                        size={"icon"}
                        title="Chat with document"
                        className="p-2 bg-accent rounded-lg cursor-pointer"
                        disabled={(docDeleteId===doc.documentId)}
                        onClick={()=> deleteDocument(doc.documentId)}
                        >
                        {
                          docDeleteId===doc.documentId?(
                             <Loader2 className="w-5 h-5 text-destructive animate-spin"/>
                          ):(
                             <Trash2 className="w-5 h-5 text-destructive"/>
                          )
                        }
                         
                        </Button>

                </div>
              </div>
            ))
          }
         </div>
        </CardContent>
      </Card>
  )
}

export default DocumentLists