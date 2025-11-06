import React, { useState, useEffect } from "react";
import axios from "axios";
import { io, Socket } from "socket.io-client";

const BACKEND_URL = "http://localhost:3000";

interface Article {
  jobId: string;
  topic: string;
  article: string;
}

function App() {
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState("Pronto para gerar.");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [result, setResult] = useState<Article | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newSocket = io(BACKEND_URL);
    setSocket(newSocket);

    newSocket.on("article-ready", (data: Article) => {
      setStatus(`✅ Mensagem (${data.jobId}) recebido!`);
      setResult(data);
      setError(null);
    });

    newSocket.on("article-error", (data) => {
      setStatus(`❌ Erro no Job ${data.jobId}: ${data.error}`);
      setError(data.error);
      setResult(null);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;

    setResult(null);
    setError(null);
    setStatus("⏳ Enviando solicitação...");

    try {
      const response = await axios.post(`${BACKEND_URL}/article/generate`, {
        topic,
        userId: 123,
      });
      setStatus(
        `🧠 Pedido (Job ${response.data.jobId}) na fila. Aguardando o Chef...`
      );
    } catch (err) {
      setStatus("❌ Erro ao enviar solicitação.");
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || err.message);
      } else {
        setError(String(err));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex flex-col items-center py-12 px-4">
      <div className="max-w-3xl w-full bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
        <h1 className="text-3xl font-bold text-indigo-700 text-center mb-6">
          🧩 Fábrica de Conteúdo com IA
        </h1>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8"
        >
          <input
            id="topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Digite um tópico (ex: História do NestJS)"
            className="flex-1 border border-gray-300 rounded-xl p-3 text-gray-700 shadow-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 transition text-white font-semibold px-6 py-3 rounded-xl shadow-md"
          >
            Gerar Artigo
          </button>
        </form>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
          <h3 className="text-gray-800 font-medium">
            <span className="font-semibold">Status:</span> {status}
          </h3>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-4 mb-6 rounded-lg">
            <h4 className="font-bold mb-1">Erro:</h4>
            <pre className="whitespace-pre-wrap text-sm">{error}</pre>
          </div>
        )}

        {result && (
          <div className="border border-gray-200 bg-white shadow-sm rounded-xl p-6">
            <h3 className="text-2xl font-semibold text-indigo-700 mb-3">
              {result.topic}
            </h3>
            <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {result.article}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
