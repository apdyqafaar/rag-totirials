"use client";

import { useCallback, useState } from "react";
import { Card, CardContent } from "./ui/card";
import { FileRejection, useDropzone } from "react-dropzone";
import { AlertCircle, File, Terminal, UploadIcon, X } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toast } from "sonner";
import { GenerateNaonoId } from "./helpers/createUniquiId";
import  axios from "axios"

interface pageProbs {
  onfileProcessed: (resul: { documentId: string; filename: string }) => void;
  maxSize?: number;
}

interface uploadFile {
  file: File;
  id: string;
  status: "uploading" | "processing" | "completed" | "error";
  progress: number;
  error?: string;
  documentId?: string;
}
const FileUploader = ({ onfileProcessed, maxSize }: pageProbs) => {
  const [curruntFile, setCurrentFile] = useState<uploadFile | null>(null);
  
  // ondrop method
  const onDrop = useCallback( (acceptedFiles:File[], rejectedFiles:FileRejection[])=>{

    // if error hapens
    rejectedFiles.forEach(rejection => {
      const {file, errors}=rejection
      errors.forEach((error:any)=>{
        if(error.code==="file-too-large"){
          toast.error(`File ${file.name} is too large. Maximum sizw is ${maxSize} MB`)
          return
        }else if(error.code==="file-invalid-type"){
           toast.error(`File  is not supported. Please upload PDF, DOCX, MD or TXT`)
          return
        }
      })
    });

  
  if (acceptedFiles.length > 1) {
  toast.info("Only one file can be processed at a time.");
}

    // incase if the user uploads multible files take the first one
    if(acceptedFiles.length>0){
      const file=acceptedFiles[0]

      if(curruntFile && curruntFile.status!=="completed"){
        toast.error('please wait for the current file to finish processing, or remove it first')
        return
      }

      const newfile:uploadFile={
        file,
        id: GenerateNaonoId("file"),
        progress:0,
        status:"processing"
      }
    //  console.log(newfile)
      setCurrentFile(newfile)
      uploadFileApi(newfile)
    }
   
  },[maxSize, curruntFile])

  // react drop-zone usage
  const { getInputProps, getRootProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "text/markdown": [".md"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    maxSize,
    multiple: false,
  });



  // upload file actual api
  const uploadFileApi=async(uploadFile:uploadFile)=>{
    try {
      setCurrentFile(prev=>prev?.id===uploadFile.id?{...prev, status:"uploading" as const}:prev)
      // semulating the progress
      for (let i=0; i<= 100; i+= 15){
        await new Promise(resolve=> setTimeout(resolve, 100))
        setCurrentFile(prev=> prev?.id===uploadFile.id? {...prev, progress:i}:prev)
      }
      

      // sending the atual api
      let formData= new FormData()
      formData.append("file", uploadFile.file)

       const res= await axios.post("/api/upload",formData)
           const result= res.data
           console.log("result", result)
       if(result){
        console.log("result", result)
       setCurrentFile(prev=> prev?.id=== uploadFile.id?{
          ...prev,
          status:"completed",
          progress:100,
          documentId:result.documentId
         }:prev)
         toast.success(`${uploadFile.file.name} uploaded successfully `)
         onfileProcessed?.(result)
       }

   
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong!")
      setCurrentFile(prev => ({
  ...prev!,
  status: "error",
  error: " Document was not able to process please try again."
}));


    }
  }

  return (
    <div className="w-full space-y-4">
      <div {...getRootProps()}>
        <Card className="border-2 border-dashed transition-colors cursor-pointer hover:border-gray-300 z-10">
          <CardContent className="p-3">
            <input {...getInputProps()} />
            <div className="flex items-center justify-center flex-col space-y-2">
              <UploadIcon className="w-10 h-10 text-muted-foreground mb-3" />
              <h2 className="text-foreground text-lg font-medium">
                {isDragActive
                  ? "Drag the document here"
                  : "Upload your documents here"}
              </h2>
              <p className="text-muted-foreground text-sm">
                Drag and drop files. click to browes
              </p>
              <p className="text-muted-foreground text-xs">
                Supports PDF, DOCX, TXT, MD - Max 100MB - Once file at time
              </p>
              <Button variant={"outline"}>Choose file</Button>
            </div>
          </CardContent>
        </Card>
      </div>

    { curruntFile&& <Card className="mt-5 border-0">
        <CardContent className="py-4 border-0">
          <h4 className="font-medium mb-3 text-foreground">Current File :</h4>
          <div className="flex items-center gap-3 p-3 bg-accent rounded-lg">
            <File className="w-5 h-5 mr-3 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm truncate font-medium">
                 {curruntFile?.file.name}
                </span>
                <Badge
                  variant={"outline"}
                  className={`${
                    curruntFile?.status==="error"
                      ? "bg-destructive hover:bg-destructive"
                      :curruntFile.status==="completed"? "bg-green-600":"bg-accent"
                  } text-white  border-0`}
                >
                  {curruntFile?.status}
                </Badge>
              </div>
              {/* file size */}
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
  {curruntFile?.file.size ? 
    (curruntFile.file.size < 1024 * 1024 ? 
      `${(curruntFile.file.size / 1024).toFixed(1)} KB` : 
      `${(curruntFile.file.size / (1024 * 1024)).toFixed(1)} MB`
    ) : '0 KB'
  }
</div>
                
                 {curruntFile?.status==="error" ?(
                  <Button variant={"outline"} size={"sm"}>
                    Retry
                  </Button>
                 ):curruntFile?.status==="processing" &&(
                   <Button variant={"outline"} size={"sm"}>
                    <X className="w-5 h-5"/>
                  </Button>
                 )
                 }
              </div>
             

              {/* progress bar */}
             {(curruntFile?.status==="processing" || curruntFile?.status==="uploading") && <div className="mt-2">
                <Progress
                  value={curruntFile?.progress}
                  className="h-1 bg-gray-200 [&>div]:bg-foreground"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {`${curruntFile?.status}...`}
                </div>
              </div>}

    
            </div>
   
          </div>
                   {/* alert  */}
    {curruntFile?.status==="error" &&<Alert variant="destructive" className="mt-6">
   <AlertCircle className="w-5 h-5"/>
  <AlertTitle>Error Message</AlertTitle>
  <AlertDescription>
   {curruntFile.error|| " Document was not able to process please try again."}
  </AlertDescription>
</Alert>}
        </CardContent>
        
      </Card>}

      {isDragActive && (
        <div className="fixed top-0 left-0 right-0 bottom-0 bg-blue-600 opacity-40 pointer-events-none"></div>
      )}
    </div>
  );
};

export default FileUploader;
