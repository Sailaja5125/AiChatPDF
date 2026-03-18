"use client";
import * as React from "react";
import { Upload } from "lucide-react";

const FileUploadComponent: React.FC = ()=>{
    const handlefileupload = () =>{
        const el = document.createElement("input");
        el.setAttribute("type", "file");
        el.setAttribute("accept", "application/pdf");
        el.addEventListener("change" , async (event)=>{
            const target = event.target as HTMLInputElement;
            const file = target.files?.[0];
            if(file){
                const formData = new FormData();
                formData.append("pdf", file);
                await fetch("http://localhost:8000/upload", {
                    method: "POST",
                    body: formData, 
                })
            console.log("file uploaded successfully");
        }

        console.log(file);
    })
        el.click();

    }
    return(
        <div className="bg-slate-900 text-white shadow-2xl flex  justify-center items-center  p-4
            rounded-lg border-white border-2 cursor-pointer hover:bg-slate-700 transition-colors duration-300">
                <div onClick={handlefileupload} className="flex justify-center  items-center flex-col">    
                <h3>Upload File</h3>
                    <Upload />
                </div>
        </div>
    )
}

export default FileUploadComponent;