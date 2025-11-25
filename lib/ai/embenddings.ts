import{embed, embedMany} from"ai"
import {openai} from "@ai-sdk/openai"

const embedingModel=openai.embedding("text-embedding-3-small")

// generating embeddings
export async function generateEmbeddings(chunks:string[]):Promise<Array<{content:string, embedding:number[]}>> {

    const {embeddings}=await embedMany({
        model:embedingModel,
        values:chunks
    })

    return chunks.map((chunk, i)=>(
        {content:chunk, embedding:embeddings[i]}
    ))
}

export async function generateEmbedding(text:string) :Promise<number[]> {
    const {embedding}=await embed({
        model:embedingModel,
        value:text as string
    })

    return embedding
}