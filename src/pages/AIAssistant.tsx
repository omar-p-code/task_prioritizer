import { useState } from 'react';
import { useBrain } from '../hooks/useBrain';

export default function AIAssistant() {
  const { askAI } = useBrain();
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setTimeout(() => {
      const aiResponse = askAI(query);
      setResponse(aiResponse);
      setIsLoading(false);
      setQuery('');
    }, 600);
  };

  const quickQuestions = [
    "Today's plan",
    "Urgent tasks",
    "Eisenhower matrix",
    "What are my priorities?"
  ];

  return (
    <div className="p-4 pb-24 flex flex-col h-[calc(100dvh-140px)]">
      <h1 className="text-3xl font-bold mb-6">AI Assistant</h1>

      {/* Chat Area */}
      <div className="flex-1 bg-card rounded-3xl p-5 overflow-auto mb-4">
        {response ? (
          <div className="ai-bubble">
            {response}
          </div>
        ) : (
          <div className="text-center text-text-primary mt-20">
            Ask me anything about your tasks...
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 mb-4">
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => {
              setQuery(q);
              handleAsk();
            }}
            className="bg-card active:bg-card/70 px-4 py-2 rounded-2xl text-sm transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          placeholder="Type your question here..."
          className="input-field flex-1"
        />
        <button
          onClick={handleAsk}
          disabled={!query.trim() || isLoading}
          className="btn-primary px-8"
        >
          Send
        </button>
      </div>
    </div>
  );
}