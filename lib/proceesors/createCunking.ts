export async function createChunks(content:string, filename:string):Promise<string[]> {
    
    let cleanContent=content.trim().replace(/  +/g, '')
    const {RecursiveCharacterTextSplitter} = await import("@langchain/textsplitters")

    const spliter= new RecursiveCharacterTextSplitter({
        chunkSize:2000,
        chunkOverlap:400,
        separators:[
            `\n\n\n`,
            `\n\n`,
            `\n`,
            ". ",
            " ",
            ""
        ]
    })

    const chunks=await spliter.splitText(cleanContent)
    return chunks.map(chunk=> addContext(chunk, filename))
}


function addContext(chunk:string, filename:string):string{
   const docName=filename.replace(/\.[^/.]+$/, "")
   return `Document: ${filename} \n\n ${chunk}`
}