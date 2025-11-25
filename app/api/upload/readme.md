## steps we need to go

- 1: get file from the request
- 2: validate the file
- 3: save the file information to the database (mongo db),,, you can use any database
- 4: process the document (extrect text and create chunks)
- 5: generate embeddings for all chunks
- 6: strore vectors in pinecone db
- 7: update the document in mongodb with completion stats
- 8: return success response   