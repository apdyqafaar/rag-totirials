export const dynamic = "force-dynamic";
export const runtime = "nodejs"; 
export const preferredRegion = "auto";

import { generateEmbeddings } from "@/lib/ai/embenddings";
import { storeVectors } from "@/lib/ai/pinecone";
import { createDocument, updateDocument } from "@/lib/db/logic/document";
import { processDocument } from "@/lib/proceesors/document-processors";
import { nanoid } from "nanoid";
import { NextRequest, NextResponse } from "next/server";

export const POST=async(req:NextRequest)=>{
  
     try {
        // get the file
        const formData=await req.formData()
        const file=formData.get("file") as File

        // validating the file
        if(!file){
             return NextResponse.json({error:"File is required"}, {status:400})
        }
        const maxsize=10 * 1024 * 1024
        if(file.size >maxsize){
           return NextResponse.json({error:"File is too large. maximum size is 100MB"}, {status:400}) 
        }

        // preparing the id
        const preparingId=nanoid()
        const documentId=`doc_${preparingId}`

        await createDocument({
         documentId,
         title:file.name.replace(/\.[^/.]+$/, ''),
         filename:file.name,
         filetype:file.name.split(".").pop()?.toLowerCase() || "UNKNOWN",
         filesize:file.size,
         processedAt:new Date(),
         status:"processing"
        })


      //   processing the document
         const {chunks, content}= await processDocument(file)
         if(chunks.length===0){
           await updateDocument(documentId,{status:"error", errorMessage:"No chunks were created from the document"})
            return NextResponse.json({error:"No document were created from the document"},{status:400})
         }

         // generating embedings
         const embeddings=await generateEmbeddings(chunks)
         // console.log("embedding: ", embeddings)
         // strore the embedding to the vector db
         const vectorCount =await storeVectors(documentId,embeddings,{
            tittle:file.name.replace(/\.[^/.]+$/, ''),
            filename:file.name,
            filetype:file.name.split(".").pop()?.toLowerCase() || "UNKNOWN"
         })
         // console.log("vectorCount: ", vectorCount)
         // console.log("content: ", content)

         // updating the document with mongodb
         await updateDocument(documentId,{
            status:"completed",
            processedAt:new Date(),
            chunkCount:chunks.length,
            vectorCount,
            contentLength:content.length
         })

         return NextResponse.json({
            success:true,
            documentId,
            filename:file.name,
            message:`successfully processed ${chunks.length} chunks and stored ${vectorCount} vectors on pinecone `,
            status:"completed",
               originalSize:file.size,
           chunkCount:chunks.length,
            vectorCount,
            contentLength:content.length           
         
          })
        
     } catch (error) {
        console.log("file to run file processing: ",error)
        return NextResponse.json({error:"internal server error"}, {status:500})
     }

} 

