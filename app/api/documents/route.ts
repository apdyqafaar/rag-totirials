import { deleteVectors } from "@/lib/ai/pinecone"
import { deleteDocume, getAllDocuments, getDocument } from "@/lib/db/logic/document"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
    
    try {
        const docs=await getAllDocuments()
        if(docs.length===0) {
             return NextResponse.json({
            error:"No documnts were uploaded yet"
        },{status:500})
        }
        return NextResponse.json({
         success:true,
         documents:docs.map(doc=>({
            documentId:doc.documentId,
            title:doc.title,
            filename:doc.filename,
            filesize:doc.filesize,
            filetype:doc.filetype,
            uploadedAt:doc.uploadedAt,
            processedAt:doc.processedAt,
            status:doc.status,
            chunkCount:doc.chunkCount,
            vectorCount:doc.vectorCount,
         }))
})
    } catch (error) {
        console.error("Error fetching all documents", error)
        return NextResponse.json({
            error:"Failed to fetch documents"
        },{status:500})
    }
}



export async function DELETE(req:NextRequest) {

    try {

         const {searchParams}=new URL(req.url)
         const documentId=searchParams.get("documentId")

         if(!documentId){
            return NextResponse.json({
            error:"Document ID is required"
        },{status:400})
         }

        //  check if document is exists
        const document=await getDocument(documentId)

         if(!document){
            return NextResponse.json({
            error:"Document not found."
        },{status:400})
         }

        //  deleting the vectors
        await deleteVectors(documentId)

        // delete the document on mongdb
        await deleteDocume(documentId)
        return NextResponse.json({
            success:true,
            message:"document was deleted successfully"
        })
    } catch (error) {
         console.error("Error deleting the document ", error)
        return NextResponse.json({
            error:"Failed to delete document "
        },{status:500})
    }
}