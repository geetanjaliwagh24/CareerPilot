import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Send, Bot, User, Loader2, Sparkles, BookOpen } from 'lucide-react';

interface Source {
  citation: string;
  filename: string;
  distance?: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
  sources?: Source[];
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm your PlaceSync AI Assistant. I can help you with:\n• Finding placement policies\n• Checking your eligibility for drives\n• Reviewing your uploaded resume\n• Generating a study roadmap\n• Conducting mock interview practice\n\nHow can I help you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const token = localStorage.getItem('token') ?? '';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const query = input.trim();
    setInput('');
    
    // Add user message
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: query }]);
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/v1/ai/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to get response');
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        intent: data.intent,
        sources: data.sources
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Error: ${err.message}. Ensure backend is running and LLM is configured.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getIntentBadge = (intent: string) => {
    switch (intent) {
      case 'rag': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Information Retrieval</Badge>;
      case 'eligibility': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Eligibility Check</Badge>;
      case 'resume_analysis': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Resume Analysis</Badge>;
      case 'roadmap': return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Study Roadmap</Badge>;
      case 'interview': return <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">Interview Practice</Badge>;
      default: return null;
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto h-[calc(100vh-4rem)] flex flex-col">
      <div className="mb-6 flex items-center gap-3">
        <div className="bg-indigo-100 p-2 rounded-lg">
          <Sparkles className="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">AI Assistant</h1>
          <p className="text-slate-500 text-sm">Powered by LangGraph Multi-Agent Architecture</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50">
          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-100' : 'bg-slate-200'}`}>
                {msg.role === 'user' ? <User className="h-5 w-5 text-indigo-700" /> : <Bot className="h-5 w-5 text-slate-700" />}
              </div>
              
              <div className={`flex flex-col max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                  {msg.intent && (
                    <div className="mb-3">
                      {getIntentBadge(msg.intent)}
                    </div>
                  )}
                  
                  <div className="whitespace-pre-wrap leading-relaxed text-sm">
                    {msg.content}
                  </div>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> Sources
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((src, i) => (
                          <Badge key={i} variant="secondary" className="text-xs bg-slate-100 hover:bg-slate-200">
                            {src.citation}: {src.filename}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 flex items-center justify-center">
                <Bot className="h-5 w-5 text-slate-700" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="h-4 w-4 text-indigo-600 animate-spin" />
                <span className="text-sm text-slate-500">Agent is thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>
        
        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              placeholder="Ask me anything about placements, companies, or your resume..." 
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !input.trim()} className="bg-indigo-600 hover:bg-indigo-700">
              <Send className="h-4 w-4 mr-2" />
              Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
