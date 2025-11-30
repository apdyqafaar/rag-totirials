import { NextRequest, NextResponse } from "next/server";
import { convertToModelMessages, createIdGenerator, streamText, UIMessage, validateUIMessages } from "ai";
import { getDocument } from "@/lib/db/logic/document";
import { generateEmbedding } from "@/lib/ai/embenddings";
import { DocumentSource, searchSimilarVectors } from "@/lib/ai/pinecone";
import { openai } from "@ai-sdk/openai";
import { rerank } from "@/lib/ai/rerank";

export async function POST(req:NextRequest) {
    try {
        const {messages, message:singleMessage, selectedDocumentId } = await req.json();

        console.log("messages", messages)
        console.log("singleMessage", singleMessage)
        console.log("selectedDocumentId", selectedDocumentId)

        if(!selectedDocumentId){
            return NextResponse.json({ error: "Document ID is required" }, { status: 400 });
        }

        let allMessages :UIMessage[] 
        let messageText:string      

        if(singleMessage){
            allMessages = [singleMessage];
            messageText=singleMessage.parts.find((part:any)=>part.type==="text")?.text ||singleMessage.content ||""
        }else if(messages && messages.length>0){
            allMessages=messages
            const latestMessage=messages[messages.length-1]
            messageText=latestMessage.parts.find((part:any)=>part.type==="text")?.text ||latestMessage.content ||""
        }else{
            return NextResponse.json({ error: "No message provided" }, { status: 400 });
        }

        let validatedMessages:UIMessage[]
        try {
            validatedMessages= await validateUIMessages({
                messages:allMessages
            })
        } catch (error) {
            console.log("Error validating messages:", error);
              throw error
        }

        let context=""

        if(selectedDocumentId && messageText){

            try {
                const doc=await getDocument(selectedDocumentId)
                if(doc){
                    // generating embeddings
                    const queryEmbedding=await generateEmbedding(messageText)

                    // pincone similarity
                const searchResult=await searchSimilarVectors(queryEmbedding, 20, {documentId:{$eq:selectedDocumentId}})


                // cohere rerank
                const rerankedResult=await rerank(messageText, searchResult)

                // preparing the context using ranked result
                const contextChunks=searchResult.slice(0,10).map((source:DocumentSource, i:number)=>
                `[Source ${i+1}: ${source.content}]` || "No Context"
                ).join('\n\n')

                context=`You have access to the following context form the document ${doc.tittle}: \n\n ${contextChunks}`
                }
            } catch (error) {
                console.log("Error fetching context:", error);
                  throw error
            }

        }


        const result =streamText({
            model:openai("gpt-5-mini-2025-08-07"),
            system:`You are helpful Ai assistant that answers questions based on document context.
            ${context || "no document context available."}

            IMPORTANT INSTRUCTIONS:
            -extract specific facts, numbers, and details from the context above 
            -if the context contains the answer provide the exact information
            -quote the specific amounts percentages and figures when available 
            -id the context doesn't contain the requested information clearly state this 
            -always base your answers on the provided context, not general knowledge
            `,
            messages:convertToModelMessages(validatedMessages),
            // temperature:0.5
        })

        result.consumeStream()
        return result.toUIMessageStreamResponse({
            originalMessages:validatedMessages,
            generateMessageId:createIdGenerator({
                prefix:"msg",
                size:16
            }),
            onFinish:async({messages})=>{
                try {
                   
                    for(const  message of messages){

                        const textContent=message.parts?.filter(p=> p.type==="text")
                        .map(p=> p.text).join('')
                        const {Message}=await import("@/lib/db/schema")

                        await Message.create({
                            id:message.id,
                            conversationId:selectedDocumentId,
                            role:message.role as any,
                            content:textContent,
                            documentId:selectedDocumentId,
                            context:message.role==="user"?"":context.substring(0, 1000)||""
                        })
                    }
                } catch (error) {
                    console.log(error)
                    throw error
                }
            }
        })

    } catch (error) {
        console.log("Error in chat route:", error);
        return NextResponse.json("Internal Server Error", { status: 500 });
    }
}