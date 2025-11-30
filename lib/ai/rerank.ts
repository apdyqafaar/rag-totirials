
export async function rerank(query:string, documents:any[], ) {
    

    const apiKey=process.env.COHERE_API
    if(!apiKey) {
       console.log("COHERE_API_KEY is not set")
    return documents
    }
  

    try {
        const documentText=documents.map(item=> item.content)
   const response=await fetch("https://api.cohere.com/v2/rerank",{
    method:"POST",
    headers:{
        "Content-Type":"Application/json",
        "Authorization":`Bearer ${apiKey}`
    },
    body: JSON.stringify({
        model:"rerank-v3.5",
        query,
        documents:documentText,
        max_tokens_per_doc:4096
    })

   })

   if(!response.ok){
    console.log("Error reranking documents:", response.statusText)
    return documents
   }
   
   const result=await response.json()
   console.log("result_reranked", result)


//    formating to its original format
const rerankedDocuments=[]
for(const item of result.results){
    const originalDo=documents[item.index]
    if(originalDo){
        rerankedDocuments.push({
            ...originalDo,
            similarity:item.relevance_score
        })
    }
}

console.log("rerankedDocuments", rerankedDocuments)
return rerankedDocuments
    } catch (error) {
        console.log("error from cohere: ",error)
        return documents
    }

    
}