import { Worker } from "bullmq";
import IORedis from 'ioredis';
import { QdrantVectorStore } from '@langchain/qdrant';
import { OllamaEmbeddings } from "@langchain/ollama";
import { Document } from "@langchain/core/documents";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import dotenv from 'dotenv';

dotenv.config();
const connection = new IORedis({ maxRetriesPerRequest: null });
const worker = new Worker(
  'file-upload-queue',
  async job => {
    try {
      const data = JSON.parse(job.data);
    console.log(`Processing file: ${data.filename} at path: ${data.path}`);
    /**
     * path data.path
     * read the pdf from the path
     * chunk the pdf
     * call openai embedding model for every chunk
     * store the chunk in qdrant db
     */
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();

    console.log(docs);
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 100, chunkOverlap: 0 })
    console.log("Splitting text...");
    const splitDocs = await splitter.splitDocuments(docs);
    console.log(splitDocs);

    const embeddings = new OllamaEmbeddings({
    model: "mxbai-embed-large", // Default value
    baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
  url: process.env.QDRANT_URL || "https://85b2a478-693a-49e4-a868-ac90d7fa5309.sa-east-1-0.aws.cloud.qdrant.io:6333",
  apiKey: process.env.QDRANT_API_KEY,
  collectionName: "pdf-documents",
});
      await vectorStore.addDocuments(splitDocs);
      console.log("all docs are added to vector store");
    } catch (error) {
      console.error("Error processing file:", error);
      throw error;
    }
  },
  { connection }
);


/**
 * 
 * import {QdrantClient} from '@qdrant/js-client-rest';

const client = new QdrantClient({
    url: 'https://85b2a478-693a-49e4-a868-ac90d7fa5309.sa-east-1-0.aws.cloud.qdrant.io:6333',
    apiKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.p5453t-xL-Zazircq8KrU3DB42NEJG-GMcospcqqvn4',
});

try {
    const result = await client.getCollections();
    console.log('List of collections:', result.collections);
} catch (err) {
    console.error('Could not get collections:', err);
}
 */