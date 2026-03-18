import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import { QdrantVectorStore } from '@langchain/qdrant';
import { OllamaEmbeddings } from "@langchain/ollama";
import dotenv from 'dotenv';
import { Groq } from 'groq-sdk';
dotenv.config();


const app = express();
app.use(cors());
const queue = new Queue("file-upload-queue",{
    connection:{
        host: "localhost",
        port: 6379
    }
});
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });



app.get("/", (req, res)=>{
    res.json({message: "Hello from server"});
});


app.get("/chat" ,async (req, res)=>{
  const query = req.query.q || "Salient Features of GST ?";
  const embeddings = new OllamaEmbeddings({
    model: "mxbai-embed-large", // Default value
    baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  });

  const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
  url: process.env.QDRANT_URL || "https://85b2a478-693a-49e4-a868-ac90d7fa5309.sa-east-1-0.aws.cloud.qdrant.io:6333",
  apiKey: process.env.QDRANT_API_KEY,
  collectionName: "pdf-documents",
});
   

const retriver = vectorStore.asRetriever({
    k:2
});
const result  = await retriver.invoke(query);
const SYSTEM_PROMPT = `You are a helpful assistant for answering questions based on the provided context. Use the following context to answer the question. If you don't know the answer, say you don't know. Always use all the information in the context to provide a comprehensive answer. ${JSON.stringify(result)}`;

const chatCompletions = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT
      },
      {
        role: "user",
        content: query
      },
    ],
    model: "openai/gpt-oss-20b",
  });


return res.json({message : chatCompletions.choices[0].message.content , docs:result});
})


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.originalname.replace(/\.pdf$/i, '') + '-' + uniqueSuffix + '.pdf');
    }
});
const upload = multer({ storage });

app.post("/upload", upload.single("pdf"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }
    await queue.add("file-ready", JSON.stringify({
         filename: req.file.originalname,
         destination:req.file.destination,
         path: req.file.path
     }));
    res.json({ message: "File uploaded successfully", filename: req.file.originalname });
});

app.listen(8000, ()=>console.log(`http://localhost:8000`));