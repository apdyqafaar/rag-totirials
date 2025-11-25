export async function processPDF(file:File):Promise<string> {
    try {
     const {PDFLoader}=await import("@langchain/community/document_loaders/fs/pdf")
     
    const blob=new Blob([await file.arrayBuffer()], {type:"application/pdf"})
    const loader= new PDFLoader(blob)
    const docs= await loader.load() 
    
    let fullText=""

    docs.forEach((doc, i)=>{
        if(doc.pageContent.trim()){
            fullText+= `\n\npage ${i+1} :\n${doc.pageContent.trim()}`
        }
    })
    if(!fullText.trim()) return `No text content could be extrected from ${file.name}. The PDF might be image-based or encrypted`

    console.log(`PDF loaded successfully with ${docs.length} pages`) 
    return fullText.trim() 

    } catch (error) {
        console.error("Error processing PDF:", error)
        throw error
    }
  

} 