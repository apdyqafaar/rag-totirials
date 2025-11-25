import { createChunks } from "./createCunking";
import { processPDF } from "./pdfProcessor";

export async function processDocument(file:File) :Promise<{content:string, chunks:string[]}> {
    
    try {
        const filetype=file.name.split(".").pop()?.toLowerCase() || "UNKNOWN";
        let content=""
        
        // choosing the right processing file method based on file type
        switch (filetype){
            case "pdf":
                console.log("processing pdf file: ", file.name)
                content=await processPDF(file)
                break
             case "docx":
                console.log("processing DOCX file: ", file.name)
                // content=await processDOCX(file)
                break
             case "text":
                console.log("processing TEXT file: ", file.name)
                // content=await processTEXT(file)
                break
            default:
                throw new Error(`Unsupported file type: ${file.name}`)
        }

        const chunks=await createChunks(content, file.name)
        return {content, chunks}
    } catch (error) {
        console.error("Error Processing document", error)
        throw error
    }
}