import { Pinecone } from "@pinecone-database/pinecone";

let pineconeCLient: Pinecone | null = null;

// initialation pinecone
export function getPineconeClient(): Pinecone {
  if (!pineconeCLient) {
    pineconeCLient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });
  }

  return pineconeCLient;
}

// get pinecone index
export function getPineconeIndex() {
  const client = getPineconeClient();
  return client.Index(process.env.PINECONE_INDEX_NAME! || "rag-document");
}

// saving vectors
export async function storeVectors(
  documentId: string,
  chunks: Array<{ content: string; embedding: number[] }>,
  metadata: { tittle: string; filename: string; filetype: string }
) {

  try {
    const index= getPineconeIndex()

    const vectors=chunks.map((chunk, i)=> ({
        id:`${documentId}-chunk-${i}`,
        values:chunk.embedding,
        metadata:{
            documentId,
            content:chunk.content,
            ...metadata,
            timestamp:new Date().toISOString()
        }
    }))

    // saving the data
    const batchSize=100
    for(let i=0; i<vectors.length; i+=batchSize){
        const bacht=vectors.slice(i, i+ batchSize)
        await index.upsert(bacht)
       
    }
    
    console.log(`${vectors.length} vectors were stored in pinecone for document ${documentId}`)
 return vectors.length

  } catch (error) {
    console.log("Error storing vectors in pinecone ", error)
    throw error
  }
    
}


// delete vector
export async function deleteVectors(documentId:string) {
  console.log("deleting fectors from pinecone db")
  try {
    const index=getPineconeIndex()
    await index.deleteMany({
     ids: documentId
    })

    console.log(`${documentId} vectors were deleted successfully`)
  } catch (error) {
    console.log(error)
    throw error
  }
}
