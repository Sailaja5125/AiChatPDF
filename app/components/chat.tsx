'use client';

import * as React from 'react';
import { Input  } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import  { ArrowUpIcon } from 'lucide-react';

interface Doc{
    pageContent?: string;
    metadata?:{
        loc?:{
            pageNumber?: number;
        };
    source?: string;
    }
}
interface IMessage {
    role: "user" | "assistant";
    message?: string;
    content?: string;
    documents?: Doc[];
}
const ChatComponent = () => {
  const [query, setQuery] = React.useState("");
  const [response, setResponse] = React.useState<IMessage[]>([]);   

  const handleSubmit = async()=>{
    setResponse(prev => [...prev, {role: "user", content: query}]);
    const res  = await fetch(`http://localhost:8000/chat?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    console.log(data.message) ;
    setResponse(prev => [...prev, {role: "assistant", content: data?.message ,documents: data.docs }]);
  }
  return(
    <div className='p-4'>
    <div className='flex flex-col gap-4'>
        <div className='flex flex-col gap-2'>
            {response.map((res, index) => (
                <div
                    key={index}
                    className={`flex ${res.role === "user" ? "justify-end" : "justify-start"}`}
                >
                    <div className={`max-w-xs p-3 rounded-lg ${res.role === "user" ? "bg-blue-100 text-black" : "bg-gray-100 text-black"}`}>
                        <p>{res.message || res.content}</p>
                    </div>
                </div>
            ))}
        </div>
        <div className='fixed bottom-4 w-1/2 flex gap-2 px-4 justify-center items-center'>
            <Input
                placeholder='type your message'
                onChange={(e) => setQuery(e.target.value)}
                value={query}
            />
            <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                disabled={!query.trim()}
                onClick={handleSubmit}
            >
                <ArrowUpIcon />
            </Button>
        </div>
    </div>
    </div>
  )
}


export default ChatComponent;
